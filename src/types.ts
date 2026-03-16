/** Types for Cloudflare /crawl API */

/** Crawl job status values */
export type CrawlStatus =
  | "running"
  | "completed"
  | "cancelled_due_to_timeout"
  | "cancelled_due_to_limits"
  | "cancelled_by_user"
  | "errored";

/** URL record status values */
export type UrlStatus =
  | "queued"
  | "completed"
  | "disallowed"
  | "skipped"
  | "errored"
  | "cancelled";

/** Single crawled page record */
export interface CrawlRecord {
  url: string;
  status: UrlStatus;
  markdown?: string;
  html?: string;
  json?: unknown;
  metadata: {
    status: number;
    title: string;
    url: string;
  };
}

/** Crawl job result from API */
export interface CrawlResult {
  id: string;
  status: CrawlStatus;
  browserSecondsUsed?: number;
  total: number;
  finished: number;
  records: CrawlRecord[];
  cursor?: number;
}

/** API response wrapper */
export interface ApiResponse<T> {
  success: boolean;
  result: T;
  errors?: { code: number; message: string }[];
}

/** Form options for crawl request */
export interface CrawlOptions {
  url: string;
  limit?: number;
  depth?: number;
  source?: "all" | "sitemaps" | "links";
  formats?: ("html" | "markdown" | "json")[];
  render?: boolean;
  maxAge?: number;
  modifiedSince?: number;
  authenticate?: {
    username: string;
    password: string;
  };
  options?: {
    includeExternalLinks?: boolean;
    includeSubdomains?: boolean;
    includePatterns?: string[];
    excludePatterns?: string[];
  };
}
