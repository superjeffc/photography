import { isPromotionalPricingActive } from '../data/pricingConfig';
import { rewriteHtmlToRegularPricing } from './pricingRewriter';

// Keep identical to public/_headers so Worker-served HTML responses match static assets.
const SECURITY_HEADERS: ReadonlyArray<readonly [string, string]> = [
  [
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: https://assets.superjeffc.com https://images.unsplash.com; connect-src 'self' https://script.google.com https://script.googleusercontent.com https://cloudflareinsights.com; frame-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests",
  ],
  ['Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload'],
  ['X-Content-Type-Options', 'nosniff'],
  ['X-Frame-Options', 'DENY'],
  ['Referrer-Policy', 'strict-origin-when-cross-origin'],
  ['Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()'],
];

const NULL_BODY_STATUSES = new Set([204, 205, 304]);

function withSecurityHeaders(response: Response, cacheControl?: string): Response {
  const headers = new Headers(response.headers);
  for (const [name, value] of SECURITY_HEADERS) {
    headers.set(name, value);
  }
  if (cacheControl) {
    headers.set('Cache-Control', cacheControl);
  }
  return new Response(
    NULL_BODY_STATUSES.has(response.status) ? null : response.body,
    {
      status: response.status,
      statusText: response.statusText,
      headers,
    },
  );
}

function isHtmlNavigationPath(pathname: string): boolean {
  if (pathname === '/' || pathname === '/index.html') {
    return true;
  }
  const lastSegment = pathname.split('/').pop() ?? '';
  return !lastSegment.includes('.');
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      const headers = new Headers({ Allow: 'GET, HEAD' });
      for (const [name, value] of SECURITY_HEADERS) {
        headers.set(name, value);
      }
      return new Response('Method Not Allowed', {
        status: 405,
        headers,
      });
    }

    const url = new URL(request.url);
    if (!isHtmlNavigationPath(url.pathname)) {
      const asset = await env.ASSETS.fetch(request);
      return withSecurityHeaders(asset);
    }

    const promoActive = isPromotionalPricingActive();
    const assetHeaders = new Headers(request.headers);
    if (!promoActive) {
      assetHeaders.delete('if-none-match');
      assetHeaders.delete('if-modified-since');
    }

    const indexUrl = new URL('/index.html', url.origin);
    const assetResponse = await env.ASSETS.fetch(
      new Request(indexUrl, {
        method: request.method,
        headers: assetHeaders,
      }),
    );

    if (!assetResponse.ok) {
      return withSecurityHeaders(
        assetResponse,
        assetResponse.status === 304 ? 'no-cache' : undefined,
      );
    }

    const contentType = assetResponse.headers.get('content-type') ?? '';
    if (!contentType.includes('text/html')) {
      return withSecurityHeaders(assetResponse);
    }

    if (promoActive) {
      return withSecurityHeaders(assetResponse, 'no-cache');
    }

    if (request.method === 'HEAD') {
      const headers = new Headers(assetResponse.headers);
      headers.delete('content-length');
      headers.delete('etag');
      for (const [name, value] of SECURITY_HEADERS) {
        headers.set(name, value);
      }
      headers.set('Cache-Control', 'no-cache');
      return new Response(null, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers,
      });
    }

    return withSecurityHeaders(rewriteHtmlToRegularPricing(assetResponse), 'no-cache');
  },
} satisfies ExportedHandler<Env>;
