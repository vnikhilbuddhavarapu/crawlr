# crawlr

A React + Cloudflare Workers application for crawling websites using the Cloudflare Browser Rendering `/crawl` API.

## Overview

crawlr provides a web interface to crawl entire websites with a single API call. It leverages Cloudflare's Browser Rendering service to:

- Discover URLs from sitemaps and page links
- Render pages in a headless browser (or fetch HTML directly)
- Return content in HTML or Markdown format

**Key Features:**
- Simple URL input with expandable advanced options
- Real-time crawl progress with polling
- Expandable result cards showing crawled page content
- Filter results by status (completed, blocked, skipped, errors)

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                   React Frontend                     │
│  (CrawlForm, CrawlResults, useCrawl hook)           │
└───────────────────────┬─────────────────────────────┘
                        │ /api/crawl
                        ▼
┌─────────────────────────────────────────────────────┐
│              Cloudflare Worker (Backend)             │
│  Proxies requests to Browser Rendering API          │
│  Keeps API token secure (not exposed to client)     │
└───────────────────────┬─────────────────────────────┘
                        │ REST API
                        ▼
┌─────────────────────────────────────────────────────┐
│           Cloudflare Browser Rendering API           │
│              /crawl endpoint                         │
└─────────────────────────────────────────────────────┘
```

## How It Works

### Backend (Worker)

The Worker in `worker/index.ts` acts as a secure proxy:

1. **POST /api/crawl** - Forwards crawl options to Cloudflare API, returns job ID
2. **GET /api/crawl/:id** - Polls job status, returns progress and results
3. **DELETE /api/crawl/:id** - Cancels an active crawl job

The API token is stored securely in environment variables, never exposed to the frontend.

### Frontend (React)

- **`useCrawl.ts`** - Custom hook managing crawl lifecycle (start, poll, cancel)
- **`CrawlForm.tsx`** - URL input with expandable advanced options
- **`CrawlResults.tsx`** - Displays results with expandable cards per page

### Polling Flow

1. User submits URL via form
2. Worker calls Cloudflare API, receives job ID immediately
3. Frontend polls job status every 5 seconds
4. When complete, fetches full results and displays them

## Prerequisites

1. **Cloudflare Account** - [Sign up](https://dash.cloudflare.com/sign-up)
2. **API Token** - Create at [Cloudflare API Tokens](https://dash.cloudflare.com/profile/api-tokens)
   - Required permission: `Browser Rendering - Edit`
3. **Node.js** - v18 or later

## Setup

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd crawlr
npm install
```

### 2. Configure Environment Variables

Copy the example file:

```bash
cp .dev.vars.example .dev.vars
```

Edit `.dev.vars` with your credentials:

```
CF_ACCOUNT_ID=your_account_id_here
CF_API_TOKEN=your_api_token_here
```

- **Account ID**: Found in your [Cloudflare dashboard](https://dash.cloudflare.com) URL or Workers overview
- **API Token**: Create at [API Tokens](https://dash.cloudflare.com/profile/api-tokens) with `Browser Rendering - Edit` permission

### 3. Run Locally

```bash
npm run dev
```

Opens at `http://localhost:5173`

### 4. Deploy to Production

```bash
npm run deploy
```

For production, set secrets via Wrangler:

```bash
wrangler secret put CF_ACCOUNT_ID
wrangler secret put CF_API_TOKEN
```

## Usage

1. Enter a URL to crawl
2. Select output format (Markdown or HTML)
3. Optionally expand "Advanced Options" to configure:
   - Page limit and max depth
   - URL source (sitemaps, links, or both)
   - Rendering mode (browser or HTML-only)
   - Include/exclude patterns
   - External links and subdomain options
4. Click "Crawl" and watch progress
5. Results appear as expandable cards with content preview

## Crawl Options Reference

| Option | Default | Description |
|--------|---------|-------------|
| `limit` | 10 | Max pages to crawl |
| `depth` | Unlimited | Max link depth from start URL |
| `source` | all | URL discovery: `all`, `sitemaps`, `links` |
| `formats` | html | Output: `html`, `markdown`, `json` |
| `render` | true | `true` = browser, `false` = HTML only |
| `includePatterns` | - | Wildcard patterns to include |
| `excludePatterns` | - | Wildcard patterns to exclude |

## Project Structure

```
crawlr/
├── src/
│   ├── App.tsx           # Main app component
│   ├── CrawlForm.tsx     # URL input form
│   ├── CrawlResults.tsx  # Results display
│   ├── useCrawl.ts       # Crawl state management hook
│   ├── types.ts          # TypeScript types
│   └── index.css         # TailwindCSS import
├── worker/
│   └── index.ts          # Worker API proxy
├── .dev.vars             # Local secrets (gitignored)
├── .dev.vars.example     # Example secrets template
├── wrangler.jsonc        # Cloudflare Worker config
└── package.json
```

## Troubleshooting

### "Failed to start crawl"
- Verify API token has `Browser Rendering - Edit` permission
- Check account ID is correct

### All URLs show "disallowed"
- Target site's `robots.txt` blocks the crawler
- Crawler identifies as `CloudflareBrowserRenderingCrawler/1.0`
- For your own sites: create WAF skip rule to allowlist

### Crawl cancelled due to limits
- Free plan: 10 minutes browser time/day
- Upgrade to Paid plan for higher limits
- Use `render: false` for static content

## Resources

- [Cloudflare Browser Rendering Docs](https://developers.cloudflare.com/browser-rendering/)
- [/crawl Endpoint Reference](https://developers.cloudflare.com/browser-rendering/rest-api/crawl-endpoint/)
- [Workers Documentation](https://developers.cloudflare.com/workers/)
- [API Token Creation](https://dash.cloudflare.com/profile/api-tokens)

## License

MIT
