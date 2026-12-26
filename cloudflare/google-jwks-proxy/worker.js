/**
 * Proxies Google's public JWKS so an Iran-hosted VPS can validate Google ID tokens.
 * Cloudflare's edge (outside Iran) fetches www.googleapis.com; your VPS calls this Worker.
 *
 * Deploy: see README.md in this folder.
 */
const GOOGLE_CERTS_URL = 'https://www.googleapis.com/oauth2/v3/certs';

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(),
      });
    }

    const isCertsPath =
      path === '/oauth2/v3/certs' || path === '/certs' || path === '/';

    if (
      isCertsPath &&
      (request.method === 'GET' || request.method === 'HEAD')
    ) {
      try {
        const upstream = await fetch(GOOGLE_CERTS_URL, {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            'User-Agent': 'kidytoy-google-jwks-proxy/1.0',
          },
          cf: {cacheTtl: 3600, cacheEverything: true},
        });

        const headers = {
          ...corsHeaders(),
          'Content-Type':
            upstream.headers.get('Content-Type') || 'application/json',
          'Cache-Control': 'public, max-age=3600',
        };

        if (request.method === 'HEAD') {
          return new Response(null, {
            status: upstream.status,
            headers,
          });
        }

        const body = await upstream.text();
        return new Response(body, {
          status: upstream.status,
          headers,
        });
      } catch (error) {
        return new Response(
          JSON.stringify({
            error: 'Failed to fetch Google JWKS',
            detail: String(error),
          }),
          {
            status: 502,
            headers: {
              ...corsHeaders(),
              'Content-Type': 'application/json',
            },
          },
        );
      }
    }

    return new Response(
      'Google JWKS proxy. Use GET /oauth2/v3/certs\n',
      {status: 404, headers: {'Content-Type': 'text/plain'}},
    );
  },
};

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}
