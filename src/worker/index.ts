import { isPromotionalPricingActive } from '../data/pricingConfig';
import { rewriteHtmlToRegularPricing } from './pricingRewriter';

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
      return new Response('Method Not Allowed', {
        status: 405,
        headers: { Allow: 'GET, HEAD' },
      });
    }

    const url = new URL(request.url);
    if (!isHtmlNavigationPath(url.pathname)) {
      return env.ASSETS.fetch(request);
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
      return assetResponse;
    }

    const contentType = assetResponse.headers.get('content-type') ?? '';
    if (!contentType.includes('text/html')) {
      return assetResponse;
    }

    if (promoActive) {
      const headers = new Headers(assetResponse.headers);
      headers.set('cache-control', 'public, max-age=0, must-revalidate');
      return new Response(assetResponse.body, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers,
      });
    }

    if (request.method === 'HEAD') {
      const headers = new Headers(assetResponse.headers);
      headers.delete('content-length');
      headers.delete('etag');
      headers.set('cache-control', 'public, max-age=0, must-revalidate');
      return new Response(null, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers,
      });
    }

    return rewriteHtmlToRegularPricing(assetResponse);
  },
} satisfies ExportedHandler<Env>;
