/** Crawl form with basic and advanced options */

import { useState } from 'react';
import { Search, Settings, ChevronDown, ChevronUp } from 'lucide-react';
import type { CrawlOptions } from './types';

interface CrawlFormProps {
  onSubmit: (options: CrawlOptions) => void;
  isLoading: boolean;
}

export function CrawlForm({ onSubmit, isLoading }: CrawlFormProps) {
  const [url, setUrl] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  // Advanced options state
  const [limit, setLimit] = useState(10);
  const [depth, setDepth] = useState<number | ''>('');
  const [source, setSource] = useState<'all' | 'sitemaps' | 'links'>('all');
  const [format, setFormat] = useState<'html' | 'markdown'>('markdown');
  const [render, setRender] = useState(true);
  
  // Pattern options
  const [includePatterns, setIncludePatterns] = useState('');
  const [excludePatterns, setExcludePatterns] = useState('');
  const [includeExternalLinks, setIncludeExternalLinks] = useState(false);
  const [includeSubdomains, setIncludeSubdomains] = useState(false);
  
  // Authentication options
  const [useAuth, setUseAuth] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const options: CrawlOptions = {
      url,
      limit,
      formats: [format],
      render,
    };

    // Add optional fields only if set
    if (depth) options.depth = depth;
    if (source !== 'all') options.source = source;
    
    // Pattern options
    if (includePatterns || excludePatterns || includeExternalLinks || includeSubdomains) {
      options.options = {};
      if (includePatterns) options.options.includePatterns = includePatterns.split('\n').filter(Boolean);
      if (excludePatterns) options.options.excludePatterns = excludePatterns.split('\n').filter(Boolean);
      if (includeExternalLinks) options.options.includeExternalLinks = true;
      if (includeSubdomains) options.options.includeSubdomains = true;
    }
    
    // Authentication (HTTP Basic Auth)
    if (useAuth && username && password) {
      options.authenticate = { username, password };
    }

    onSubmit(options);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Basic URL input */}
      <div className="flex gap-2">
        <div className="flex-1">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
            required
            className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-500 focus:border-transparent"
          />
        </div>
        <button
          type="submit"
          disabled={isLoading || !url}
          className="px-6 py-3 bg-white hover:bg-zinc-200 active:bg-zinc-300 disabled:bg-zinc-700 disabled:cursor-not-allowed text-black font-medium rounded-lg transition-colors flex items-center gap-2 cursor-pointer"
        >
          <Search size={18} />
          {isLoading ? 'Starting...' : 'Crawl'}
        </button>
      </div>

      {/* Quick format selector */}
      <div className="flex gap-2">
        <span className="text-zinc-400 text-sm py-1">Format:</span>
        {(['markdown', 'html'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFormat(f)}
            className={`px-3 py-1 text-sm rounded-md transition-colors cursor-pointer ${
              format === f
                ? 'bg-white text-black'
                : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 active:bg-zinc-600'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Advanced options toggle */}
      <button
        type="button"
        onClick={() => setShowAdvanced(!showAdvanced)}
        className="flex items-center gap-2 text-zinc-400 hover:text-white active:text-zinc-300 transition-colors text-sm cursor-pointer"
      >
        <Settings size={16} />
        Advanced Options
        {showAdvanced ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>

      {/* Advanced options panel */}
      {showAdvanced && (
        <div className="bg-zinc-800/50 border border-zinc-700 rounded-lg p-4 space-y-4">
          {/* Row 1: Limit and Depth */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-zinc-400 text-sm mb-1">Page Limit</label>
              <input
                type="number"
                value={limit}
                onChange={(e) => setLimit(Number(e.target.value))}
                min={1}
                max={100000}
                className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-zinc-500"
              />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm mb-1">Max Depth</label>
              <input
                type="number"
                value={depth}
                onChange={(e) => setDepth(e.target.value ? Number(e.target.value) : '')}
                placeholder="Unlimited"
                min={1}
                max={100000}
                className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-md text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-500"
              />
            </div>
          </div>

          {/* Row 2: Source and Render */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-zinc-400 text-sm mb-1">URL Source</label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value as typeof source)}
                className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-zinc-500"
              >
                <option value="all">Sitemaps + Links</option>
                <option value="sitemaps">Sitemaps Only</option>
                <option value="links">Links Only</option>
              </select>
            </div>
            <div>
              <label className="block text-zinc-400 text-sm mb-1">Rendering</label>
              <select
                value={render ? 'true' : 'false'}
                onChange={(e) => setRender(e.target.value === 'true')}
                className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-zinc-500"
              >
                <option value="true">Browser (JS)</option>
                <option value="false">HTML Only (Fast)</option>
              </select>
            </div>
          </div>

          {/* Row 3: Toggles */}
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-zinc-400 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={includeExternalLinks}
                onChange={(e) => setIncludeExternalLinks(e.target.checked)}
                className="w-4 h-4 rounded border-zinc-600 bg-zinc-800 text-white focus:ring-zinc-500"
              />
              Include external links
            </label>
            <label className="flex items-center gap-2 text-zinc-400 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={includeSubdomains}
                onChange={(e) => setIncludeSubdomains(e.target.checked)}
                className="w-4 h-4 rounded border-zinc-600 bg-zinc-800 text-white focus:ring-zinc-500"
              />
              Include subdomains
            </label>
          </div>

          {/* Row 4: Patterns */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-zinc-400 text-sm mb-1">
                Include Patterns (one per line)
              </label>
              <textarea
                value={includePatterns}
                onChange={(e) => setIncludePatterns(e.target.value)}
                placeholder="**/docs/**&#10;**/api/**"
                rows={3}
                className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-md text-white placeholder-zinc-500 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-zinc-500"
              />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm mb-1">
                Exclude Patterns (one per line)
              </label>
              <textarea
                value={excludePatterns}
                onChange={(e) => setExcludePatterns(e.target.value)}
                placeholder="*/admin/*&#10;*/login*"
                rows={3}
                className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-md text-white placeholder-zinc-500 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-zinc-500"
              />
            </div>
          </div>
          
          {/* Row 5: Authentication */}
          <div className="border-t border-zinc-700 pt-4 mt-4">
            <label className="flex items-center gap-2 text-zinc-400 text-sm cursor-pointer mb-3">
              <input
                type="checkbox"
                checked={useAuth}
                onChange={(e) => setUseAuth(e.target.checked)}
                className="w-4 h-4 rounded border-zinc-600 bg-zinc-800 text-white focus:ring-zinc-500"
              />
              <span className="font-medium text-white">HTTP Basic Authentication</span>
            </label>
            {useAuth && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-zinc-400 text-sm mb-1">Username</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="username"
                    className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-md text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-500"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 text-sm mb-1">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-md text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-500"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </form>
  );
}
