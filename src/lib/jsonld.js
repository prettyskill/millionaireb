// src/lib/jsonld.js
// JSON-LD builders shared by the page templates.
import fs from 'fs'
import path from 'path'
import { absoluteUrl, getSiteUrl } from './seo'

export function getLocalResources() {
  const file = path.join(process.cwd(), 'data', 'json', 'resources.json')
  return JSON.parse(fs.readFileSync(file, 'utf8')).filter((r) => !r.deleted)
}

export function getSite() {
  try {
    return JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', 'json', 'site.json'), 'utf8'))
  } catch (e) {
    return {}
  }
}

// ItemList of SoftwareApplication for the /resources listing (one per locale).
export function resourceItemList(lang) {
  const site = getSite()
  const resources = getLocalResources()
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${site.name || ''} — recommended tools`,
    inLanguage: lang,
    numberOfItems: resources.length,
    itemListElement: resources.map((r, i) => {
      const app = {
        '@type': 'SoftwareApplication',
        name: r.name,
        description: r.description,
        url: r.url,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
      }
      if (r.price_from) {
        const m = String(r.price_from).match(/(\d+(\.\d+)?)/)
        app.offers = {
          '@type': 'Offer',
          price: m ? m[1] : undefined,
          priceCurrency: 'USD',
          url: r.url,
        }
      }
      if (r.rating) {
        app.aggregateRating = {
          '@type': 'AggregateRating',
          ratingValue: r.rating,
          ratingCount: r.rating_count || 1,
          bestRating: 5,
          worstRating: 1,
        }
      }
      return { '@type': 'ListItem', position: i + 1, item: app }
    }),
  }
}

// Article JSON-LD for a post page.
export function articleJsonLd(post, lang) {
  const site = getSite()
  const siteUrl = getSiteUrl()
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.description || undefined,
    datePublished: post.date || undefined,
    dateModified: post.updated_at || post.date || undefined,
    inLanguage: lang,
    mainEntityOfPage: absoluteUrl(lang, `/posts/${post.slug}`),
    author: { '@type': 'Organization', name: site.author || site.name || 'Editorial team', url: siteUrl },
    publisher: {
      '@type': 'Organization',
      name: site.name || 'Editorial team',
      url: siteUrl,
    },
  }
}
