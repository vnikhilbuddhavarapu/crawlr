/**
 * Worker Backend - Proxies requests to Cloudflare Browser Rendering /crawl API
 *
 * Endpoints:
 *   POST /api/crawl     - Initiate a new crawl job
 *   GET  /api/crawl/:id - Poll crawl job status/results
 *   DELETE /api/crawl/:id - Cancel a crawl job
 */

const CF_API_BASE = "https://api.cloudflare.com/client/v4/accounts";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    // Route: POST /api/crawl - Start new crawl job
    if (path === "/api/crawl" && request.method === "POST") {
      return handleStartCrawl(request, env);
    }

    // Route: GET /api/crawl/:id - Poll job status/results
    const pollMatch = path.match(/^\/api\/crawl\/([a-f0-9-]+)$/);
    if (pollMatch && request.method === "GET") {
      return handlePollCrawl(pollMatch[1], url.searchParams, env);
    }

    // Route: DELETE /api/crawl/:id - Cancel job
    if (pollMatch && request.method === "DELETE") {
      return handleCancelCrawl(pollMatch[1], env);
    }

    return new Response("Not Found", { status: 404 });
  },
} satisfies ExportedHandler<Env>;

/** Initiate a new crawl job via Cloudflare API */
async function handleStartCrawl(request: Request, env: Env): Promise<Response> {
  const body = await request.json();

  const response = await fetch(
    `${CF_API_BASE}/${env.CF_ACCOUNT_ID}/browser-rendering/crawl`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.CF_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );

  const data = await response.json();
  return Response.json(data, { status: response.status });
}

/** Poll crawl job status and retrieve results */
async function handlePollCrawl(
  jobId: string,
  searchParams: URLSearchParams,
  env: Env,
): Promise<Response> {
  // Build query string from params (limit, cursor, status)
  const queryString = searchParams.toString();
  const endpoint = `${CF_API_BASE}/${env.CF_ACCOUNT_ID}/browser-rendering/crawl/${jobId}${queryString ? "?" + queryString : ""}`;

  const response = await fetch(endpoint, {
    headers: { Authorization: `Bearer ${env.CF_API_TOKEN}` },
  });

  const data = await response.json();
  return Response.json(data, { status: response.status });
}

/** Cancel an active crawl job */
async function handleCancelCrawl(jobId: string, env: Env): Promise<Response> {
  const response = await fetch(
    `${CF_API_BASE}/${env.CF_ACCOUNT_ID}/browser-rendering/crawl/${jobId}`,
    {
      method: "DELETE",
      headers: { Authorization: `Bearer ${env.CF_API_TOKEN}` },
    },
  );

  const data = await response.json();
  return Response.json(data, { status: response.status });
}
