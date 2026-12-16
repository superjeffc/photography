import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'
import {
  getPricingSummary,
  isPromotionalPricingActive,
} from './src/data/pricingConfig.ts'

function resolveBuildTimestamp(): number {
  const override = process.env.VITE_PRICING_DATE?.trim()
  if (!override) {
    return Date.now()
  }
  const parsed = Date.parse(override)
  if (Number.isNaN(parsed)) {
    throw new Error(`Invalid VITE_PRICING_DATE value: "${override}"`)
  }
  return parsed
}

function pricingHtmlPlugin(promoActive: boolean): Plugin {
  const summary = getPricingSummary(promoActive)
  const replacements: Record<string, string> = {
    __MIN_PRICE__: String(summary.minPrice),
    __PRICE_RANGE__: summary.priceRange,
    __EXPRESS_PRICE__: String(summary.expressPrice),
    __SIGNATURE_PRICE__: String(summary.signaturePrice),
    __DELUXE_PRICE__: String(summary.deluxePrice),
    __EXPRESS_SEO_LABEL__: summary.expressSeoLabel,
    __SIGNATURE_SEO_LABEL__: summary.signatureSeoLabel,
    __DELUXE_SEO_LABEL__: summary.deluxeSeoLabel,
  }

  return {
    name: 'pricing-html-transform',
    transformIndexHtml(html) {
      let transformed = html
      for (const [token, value] of Object.entries(replacements)) {
        if (!transformed.includes(token)) {
          throw new Error(`Expected pricing placeholder "${token}" not found in index.html`)
        }
        transformed = transformed.replaceAll(token, () => value)
      }

      const leftoverToken = transformed.match(/__[A-Z_]+__/)
      if (leftoverToken) {
        throw new Error(`Unreplaced placeholder "${leftoverToken[0]}" left in index.html`)
      }

      const jsonLdMatch = transformed.match(
        /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
      )
      if (!jsonLdMatch) {
        throw new Error('JSON-LD script block not found in index.html')
      }
      JSON.parse(jsonLdMatch[1])

      return transformed
    },
  }
}

const promoActiveAtBuild = isPromotionalPricingActive(resolveBuildTimestamp())

// https://vite.dev/config/
export default defineConfig({
  base: './',
  define: {
    __PROMO_EXPIRED_AT_BUILD__: JSON.stringify(!promoActiveAtBuild),
  },
  plugins: [react(), tailwindcss(), pricingHtmlPlugin(promoActiveAtBuild)],
  build: {
    modulePreload: false,
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    cors: true,
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 5173,
    cors: true,
    allowedHosts: true,
  }
})
