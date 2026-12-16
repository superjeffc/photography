export type PackageId = 'express' | 'signature' | 'deluxe';

export interface PackagePricing {
  promoPrice: number;
  regularPrice: number;
}

/**
 * Promotional pricing runs through Dec 31, 2026 11:59:59 PM EST (New York time)
 * and automatically ends at Jan 1, 2027 12:00:00 AM EST (05:00:00 UTC).
 */
export const PROMO_END_ISO = '2027-01-01T00:00:00-05:00';
export const PROMO_END_TIMESTAMP = Date.parse(PROMO_END_ISO);

export const PACKAGE_PRICING: Record<PackageId, PackagePricing> = {
  express: { promoPrice: 150, regularPrice: 225 },
  signature: { promoPrice: 225, regularPrice: 325 },
  deluxe: { promoPrice: 275, regularPrice: 400 },
};

export function isPromotionalPricingActive(now: Date | number = Date.now()): boolean {
  const timestamp = typeof now === 'number' ? now : now.getTime();
  return timestamp < PROMO_END_TIMESTAMP;
}

export function getResolvedPackagePrice(
  id: PackageId,
  promoActive: boolean,
): { price: number; originalPrice?: number } {
  const pricing = PACKAGE_PRICING[id];
  if (promoActive) {
    return {
      price: pricing.promoPrice,
      originalPrice: pricing.regularPrice,
    };
  }
  return {
    price: pricing.regularPrice,
  };
}

export interface PricingSummary {
  promoActive: boolean;
  expressPrice: number;
  signaturePrice: number;
  deluxePrice: number;
  minPrice: number;
  maxPrice: number;
  priceRange: string;
  expressSeoLabel: string;
  signatureSeoLabel: string;
  deluxeSeoLabel: string;
}

export function getPricingSummary(promoActive: boolean): PricingSummary {
  const express = getResolvedPackagePrice('express', promoActive);
  const signature = getResolvedPackagePrice('signature', promoActive);
  const deluxe = getResolvedPackagePrice('deluxe', promoActive);

  const prices = [express.price, signature.price, deluxe.price];
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  const formatSeoLabel = (
    resolved: { price: number; originalPrice?: number },
    suffix = '',
  ): string => {
    if (resolved.originalPrice && resolved.originalPrice > resolved.price) {
      const savings = resolved.originalPrice - resolved.price;
      return `$${resolved.price}, save $${savings} off $${resolved.originalPrice}${suffix}`;
    }
    return `$${resolved.price}${suffix}`;
  };

  return {
    promoActive,
    expressPrice: express.price,
    signaturePrice: signature.price,
    deluxePrice: deluxe.price,
    minPrice,
    maxPrice,
    priceRange: `$${minPrice} - $${maxPrice}`,
    expressSeoLabel: formatSeoLabel(express),
    signatureSeoLabel: formatSeoLabel(signature, ' — Most Popular'),
    deluxeSeoLabel: formatSeoLabel(deluxe),
  };
}
