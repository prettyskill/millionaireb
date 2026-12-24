// src/lib/seo.js
// Shared SEO helpers: canonical / hreflang alternates / site URL.
// Site URL comes from NEXT_PUBLIC_SITE_URL, falling back to data/json/site.json -> url.
import fs from 'fs'
import path from 'path'
import { i18n } from './i18n-config'

export function getSiteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '')
  }
  try {
    const site = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), 'data', 'json', 'site.json'), 'utf8')
    )
    if (site.url) return String(site.url).replace(/\/$/, '')
  } catch (e) {
    // ignore
  }
  return 'http://localhost:3000'
}

// The default locale (en) is served at the root, every other locale is prefixed.
export function localePath(locale, p) {
  const clean = !p || p === '/' ? '' : p.startsWith('/') ? p : '/' + p
  if (!locale || locale === i18n.defaultLocale) return clean || '/'
  return '/' + locale + (clean || '')
}

export function absoluteUrl(locale, p) {
  const rel = localePath(locale, p)
  const site = getSiteUrl()
  return rel === '/' ? site + '/' : site + rel
}

export function hreflangAlternates(p) {
  /** @type {Record<string, string>} */
  const languages = {}
  for (const loc of i18n.locales) {
    languages[loc] = absoluteUrl(loc, p)
  }
  languages['x-default'] = absoluteUrl(i18n.defaultLocale, p)
  return languages
}

// Drop-in for a page's generateMetadata(): canonical + hreflang for one logical path.
export function seoMetadata(locale, p, extra = {}) {
  return {
    ...extra,
    alternates: {
      canonical: absoluteUrl(locale, p),
      languages: hreflangAlternates(p),
    },
  }
}
