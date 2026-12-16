import { getPricingSummary, type PricingSummary } from '../data/pricingConfig';

interface JsonLdOffer {
  '@type'?: string;
  name?: string;
  price?: string;
}

interface JsonLdNode {
  '@type'?: string;
  priceRange?: string;
  description?: string;
  hasOfferCatalog?: {
    itemListElement?: JsonLdOffer[];
  };
}

interface JsonLdGraph {
  '@graph'?: JsonLdNode[];
}

export function rewriteJsonLdPricing(
  rawJsonLd: string,
  regularSummary: PricingSummary,
  promoMinPrice: number,
): string {
  try {
    const parsed = JSON.parse(rawJsonLd) as JsonLdGraph;
    if (!Array.isArray(parsed['@graph'])) {
      return rawJsonLd;
    }

    for (const node of parsed['@graph']) {
      if (node['@type'] === 'ProfessionalService') {
        node.priceRange = regularSummary.priceRange;
        const offers = node.hasOfferCatalog?.itemListElement;
        if (Array.isArray(offers)) {
          for (const offer of offers) {
            if (typeof offer.name !== 'string') continue;
            if (offer.name.includes('Express')) {
              offer.price = String(regularSummary.expressPrice);
            } else if (offer.name.includes('Signature')) {
              offer.price = String(regularSummary.signaturePrice);
            } else if (offer.name.includes('Deluxe')) {
              offer.price = String(regularSummary.deluxePrice);
            }
          }
        }
      } else if (node['@type'] === 'WebPage' && typeof node.description === 'string') {
        node.description = node.description.replaceAll(
          `$${promoMinPrice}`,
          () => `$${regularSummary.minPrice}`,
        );
      }
    }

    return JSON.stringify(parsed).replaceAll('</', '<\\/');
  } catch {
    return rawJsonLd;
  }
}

class JsonLdPricingHandler implements HTMLRewriterElementContentHandlers {
  private buffer = '';
  private readonly regularSummary: PricingSummary;
  private readonly promoMinPrice: number;

  constructor(regularSummary: PricingSummary, promoMinPrice: number) {
    this.regularSummary = regularSummary;
    this.promoMinPrice = promoMinPrice;
  }

  text(chunk: Text): void {
    this.buffer += chunk.text;
    if (!chunk.lastInTextNode) {
      chunk.remove();
      return;
    }

    const raw = this.buffer;
    this.buffer = '';
    chunk.replace(rewriteJsonLdPricing(raw, this.regularSummary, this.promoMinPrice), {
      html: true,
    });
  }
}

export function rewriteHtmlToRegularPricing(response: Response): Response {
  const promoSummary = getPricingSummary(true);
  const regularSummary = getPricingSummary(false);

  const rewriteMetaDescription = (element: Element): void => {
    const content = element.getAttribute('content');
    if (!content) return;
    element.setAttribute(
      'content',
      content.replaceAll(`$${promoSummary.minPrice}`, () => `$${regularSummary.minPrice}`),
    );
  };

  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('etag');
  headers.set('cache-control', 'public, max-age=0, must-revalidate');

  const baseResponse = new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });

  return new HTMLRewriter()
    .on('meta[name="description"]', { element: rewriteMetaDescription })
    .on('meta[property="og:description"]', { element: rewriteMetaDescription })
    .on('meta[name="twitter:description"]', { element: rewriteMetaDescription })
    .on(
      'script[type="application/ld+json"]',
      new JsonLdPricingHandler(regularSummary, promoSummary.minPrice),
    )
    .on('li[data-package-id="express"] strong', {
      element(el) {
        el.setInnerContent(`Express 30-Minute Session (${regularSummary.expressSeoLabel}):`);
      },
    })
    .on('li[data-package-id="signature"] strong', {
      element(el) {
        el.setInnerContent(`Signature 1-Hour Session (${regularSummary.signatureSeoLabel}):`);
      },
    })
    .on('li[data-package-id="deluxe"] strong', {
      element(el) {
        el.setInnerContent(`Deluxe 1-Hour Session (${regularSummary.deluxeSeoLabel}):`);
      },
    })
    .transform(baseResponse);
}
