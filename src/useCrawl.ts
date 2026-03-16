/** Custom hook for managing crawl job lifecycle */

import { useState, useCallback } from "react";
import type { CrawlResult, CrawlOptions, ApiResponse } from "./types";

const POLL_INTERVAL = 5000; // 5 seconds
const MAX_POLL_ATTEMPTS = 120; // 10 minutes max

interface UseCrawlReturn {
  jobId: string | null;
  result: CrawlResult | null;
  isPolling: boolean;
  error: string | null;
  startCrawl: (options: CrawlOptions) => Promise<void>;
  pollJob: (id: string) => Promise<void>;
  cancelJob: () => Promise<void>;
  reset: () => void;
}

export function useCrawl(): UseCrawlReturn {
  const [jobId, setJobId] = useState<string | null>(null);
  const [result, setResult] = useState<CrawlResult | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Start a new crawl job */
  const startCrawl = useCallback(async (options: CrawlOptions) => {
    setError(null);
    setResult(null);
    setJobId(null);

    try {
      const response = await fetch("/api/crawl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(options),
      });

      const data: ApiResponse<string> = await response.json();

      if (!data.success) {
        throw new Error(data.errors?.[0]?.message || "Failed to start crawl");
      }

      setJobId(data.result);
      setIsPolling(true);

      // Auto-start polling
      await pollJobInternal(data.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    }
  }, []);

  /** Internal polling function */
  const pollJobInternal = async (id: string) => {
    let attempts = 0;

    const poll = async (): Promise<void> => {
      try {
        const response = await fetch(`/api/crawl/${id}?limit=1`);
        const data: ApiResponse<CrawlResult> = await response.json();

        if (!data.success) {
          throw new Error(data.errors?.[0]?.message || "Failed to poll job");
        }

        setResult(data.result);

        if (data.result.status === "running" && attempts < MAX_POLL_ATTEMPTS) {
          attempts++;
          await new Promise((r) => setTimeout(r, POLL_INTERVAL));
          return poll();
        }

        setIsPolling(false);

        if (data.result.status !== "running") {
          const fullResponse = await fetch(`/api/crawl/${id}`);
          const fullData: ApiResponse<CrawlResult> = await fullResponse.json();
          if (fullData.success) {
            setResult(fullData.result);
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
        setIsPolling(false);
      }
    };

    await poll();
  };

  /** Poll for job status and results */
  const pollJob = useCallback(async (id: string) => {
    await pollJobInternal(id);
  }, []);

  /** Cancel active crawl job */
  const cancelJob = useCallback(async () => {
    if (!jobId) return;

    try {
      await fetch(`/api/crawl/${jobId}`, { method: "DELETE" });
      setIsPolling(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to cancel");
    }
  }, [jobId]);

  /** Reset state */
  const reset = useCallback(() => {
    setJobId(null);
    setResult(null);
    setIsPolling(false);
    setError(null);
  }, []);

  return {
    jobId,
    result,
    isPolling,
    error,
    startCrawl,
    pollJob,
    cancelJob,
    reset,
  };
}
