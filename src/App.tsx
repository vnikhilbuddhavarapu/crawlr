/** Main App - Crawl URL form and results display */

import { useCrawl } from './useCrawl';
import { CrawlForm } from './CrawlForm';
import { CrawlResults } from './CrawlResults';
import { Loader2, XCircle, RotateCcw } from 'lucide-react';
import type { CrawlOptions } from './types';

function App() {
  const { jobId, result, isPolling, error, startCrawl, cancelJob, reset } = useCrawl();

  const handleSubmit = (options: CrawlOptions) => {
    startCrawl(options);
  };

  return (
    <div className="min-h-screen bg-zinc-900 text-white">
      {/* Header */}
      <header className="border-b border-zinc-800 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold">crawlr</h1>
          <a 
            href="https://developers.cloudflare.com/browser-rendering/rest-api/crawl-endpoint/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-zinc-400 hover:text-white transition-colors"
          >
            Cloudflare /crawl Docs
          </a>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Crawl form */}
        <section className="mb-8">
          <CrawlForm onSubmit={handleSubmit} isLoading={isPolling && !jobId} />
        </section>

        {/* Error display */}
        {error && (
          <div className="mb-6 bg-red-900/20 border border-red-800 rounded-lg p-4 flex items-start gap-3">
            <XCircle className="text-red-500 shrink-0 mt-0.5" size={18} />
            <div>
              <div className="text-red-400 font-medium">Error</div>
              <div className="text-red-300 text-sm">{error}</div>
            </div>
          </div>
        )}

        {/* Polling status */}
        {isPolling && result?.status === 'running' && (
          <div className="mb-6 bg-zinc-800 border border-zinc-700 rounded-lg p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Loader2 className="text-zinc-300 animate-spin" size={18} />
              <div>
                <div className="text-white font-medium">Crawling...</div>
                <div className="text-zinc-400 text-sm">
                  {result.finished}/{result.total} pages | Job: {jobId}
                </div>
              </div>
            </div>
            <button
              onClick={cancelJob}
              className="px-3 py-1 bg-zinc-700 hover:bg-zinc-600 active:bg-zinc-500 text-white text-sm rounded-md transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}

        {/* Results */}
        {result && result.status !== 'running' && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium">Results</h2>
              <button
                onClick={reset}
                className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white active:text-zinc-300 transition-colors cursor-pointer"
              >
                <RotateCcw size={14} />
                New Crawl
              </button>
            </div>
            <CrawlResults result={result} />
          </section>
        )}

        {/* Empty state */}
        {!jobId && !error && (
          <div className="text-center py-12 text-zinc-500">
            <p>Enter a URL to start crawling</p>
            <p className="text-sm mt-2">Powered by Cloudflare Browser Rendering</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
