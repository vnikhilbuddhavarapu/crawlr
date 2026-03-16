/** Results display with expandable cards for each crawled page */

import { useState } from 'react';
import { 
  ChevronDown, 
  ChevronUp, 
  ExternalLink, 
  CheckCircle, 
  XCircle, 
  Clock,
  Ban,
  FileText,
  Code
} from 'lucide-react';
import type { CrawlResult, CrawlRecord, UrlStatus } from './types';

interface CrawlResultsProps {
  result: CrawlResult;
}

/** Status icon and color mapping - monochromatic with green/red for success/error */
const statusConfig: Record<UrlStatus, { icon: typeof CheckCircle; color: string; label: string }> = {
  completed: { icon: CheckCircle, color: 'text-green-400', label: 'Completed' },
  queued: { icon: Clock, color: 'text-zinc-400', label: 'Queued' },
  disallowed: { icon: Ban, color: 'text-zinc-400', label: 'Disallowed' },
  skipped: { icon: Ban, color: 'text-zinc-500', label: 'Skipped' },
  errored: { icon: XCircle, color: 'text-red-400', label: 'Errored' },
  cancelled: { icon: XCircle, color: 'text-zinc-500', label: 'Cancelled' },
};

/** Single crawled page card */
function RecordCard({ record }: { record: CrawlRecord }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const config = statusConfig[record.status];
  const StatusIcon = config.icon;

  // Safely access metadata (may be undefined for non-completed records)
  const title = record.metadata?.title || record.url;
  const httpStatus = record.metadata?.status;
  
  // Generate content preview from markdown or html
  const content = record.markdown || record.html || '';
  const preview = content
    .replace(/^#.*$/gm, '') // Remove headings
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Remove links, keep text
    .replace(/[*_`]/g, '') // Remove markdown formatting
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim()
    .slice(0, 120);

  return (
    <div className="border border-zinc-700 rounded-lg overflow-hidden">
      {/* Header - always visible */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-3 bg-zinc-800 hover:bg-zinc-700 active:bg-zinc-600 flex items-center gap-3 text-left transition-colors cursor-pointer"
      >
        <StatusIcon size={18} className={config.color} />
        <div className="flex-1 min-w-0">
          <div className="text-white truncate text-sm">{title}</div>
          <div className="text-zinc-500 truncate text-xs">{record.url}</div>
          {/* Content preview for completed pages */}
          {record.status === 'completed' && preview && (
            <div className="text-zinc-400 truncate text-xs mt-1">
              {preview}...
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          {httpStatus && (
            <span className={`text-xs px-2 py-0.5 rounded ${config.color} bg-zinc-700`}>
              {httpStatus}
            </span>
          )}
          {isExpanded ? <ChevronUp size={16} className="text-zinc-400" /> : <ChevronDown size={16} className="text-zinc-400" />}
        </div>
      </button>

      {/* Expanded content */}
      {isExpanded && (
        <div className="px-4 py-3 bg-zinc-900 border-t border-zinc-700">
          {/* External link */}
          <a
            href={record.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-zinc-300 hover:text-white text-sm mb-3 transition-colors"
          >
            <ExternalLink size={14} />
            Open in browser
          </a>

          {/* Content display */}
          {record.status === 'completed' && (
            <div className="space-y-2">
              {/* Format tabs */}
              <div className="flex gap-2 mb-2">
                {record.markdown && (
                  <span className="inline-flex items-center gap-1 text-xs text-zinc-400 bg-zinc-800 px-2 py-1 rounded">
                    <FileText size={12} /> Markdown
                  </span>
                )}
                {record.html && (
                  <span className="inline-flex items-center gap-1 text-xs text-zinc-400 bg-zinc-800 px-2 py-1 rounded">
                    <Code size={12} /> HTML
                  </span>
                )}
              </div>

              {/* Content preview */}
              {record.markdown && (
                <div className="bg-zinc-800 rounded-md p-3 max-h-96 overflow-auto">
                  <pre className="text-zinc-300 text-xs whitespace-pre-wrap font-mono">
                    {record.markdown.slice(0, 5000)}
                    {record.markdown.length > 5000 && '\n\n... (truncated)'}
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* Error/skip reason */}
          {record.status !== 'completed' && (
            <div className="text-zinc-500 text-sm">
              {record.status === 'disallowed' && 'Blocked by robots.txt'}
              {record.status === 'skipped' && 'Skipped by pattern filter'}
              {record.status === 'errored' && 'Failed to crawl'}
              {record.status === 'queued' && 'Waiting to be crawled'}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Main results component */
export function CrawlResults({ result }: CrawlResultsProps) {
  const [statusFilter, setStatusFilter] = useState<UrlStatus | 'all'>('all');

  // Filter records by status
  const filteredRecords = statusFilter === 'all'
    ? result.records
    : result.records.filter(r => r.status === statusFilter);

  // Count by status
  const statusCounts = result.records.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {} as Record<UrlStatus, number>);

  return (
    <div className="space-y-4">
      {/* Summary header */}
      <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-medium text-white">Crawl Results</h3>
          <div className="text-zinc-400 text-sm">
            {result.browserSecondsUsed?.toFixed(1)}s browser time
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-4 gap-4 text-center">
          <div className="bg-zinc-700/50 rounded-md p-2">
            <div className="text-2xl font-bold text-white">{result.total}</div>
            <div className="text-xs text-zinc-400">Discovered</div>
          </div>
          <div className="bg-zinc-700/50 rounded-md p-2">
            <div className="text-2xl font-bold text-green-400">{statusCounts.completed || 0}</div>
            <div className="text-xs text-zinc-400">Completed</div>
          </div>
          <div className="bg-zinc-700/50 rounded-md p-2">
            <div className="text-2xl font-bold text-zinc-300">{statusCounts.disallowed || 0}</div>
            <div className="text-xs text-zinc-400">Blocked</div>
          </div>
          <div className="bg-zinc-700/50 rounded-md p-2">
            <div className="text-2xl font-bold text-red-400">{statusCounts.errored || 0}</div>
            <div className="text-xs text-zinc-400">Errors</div>
          </div>
        </div>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setStatusFilter('all')}
          className={`px-3 py-1 text-sm rounded-md transition-colors cursor-pointer ${
            statusFilter === 'all'
              ? 'bg-white text-black'
              : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 active:bg-zinc-600'
          }`}
        >
          All ({result.records.length})
        </button>
        {(['completed', 'disallowed', 'skipped', 'errored'] as const).map((status) => {
          const count = statusCounts[status] || 0;
          if (count === 0) return null;
          const config = statusConfig[status];
          return (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1 text-sm rounded-md transition-colors flex items-center gap-1 cursor-pointer ${
                statusFilter === status
                  ? 'bg-white text-black'
                  : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 active:bg-zinc-600'
              }`}
            >
              <config.icon size={14} className={statusFilter === status ? 'text-black' : config.color} />
              {config.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Records list */}
      <div className="space-y-2">
        {filteredRecords.length === 0 ? (
          <div className="text-center py-8 text-zinc-500">
            No records match the selected filter
          </div>
        ) : (
          filteredRecords.map((record) => (
            <RecordCard key={record.url} record={record} />
          ))
        )}
      </div>

      {/* Pagination cursor */}
      {result.cursor && (
        <div className="text-center text-zinc-500 text-sm">
          More results available (cursor: {result.cursor})
        </div>
      )}
    </div>
  );
}
