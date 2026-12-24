// src/app/sitemap.ts
// Serves /sitemap.xml for every locale, with hreflang alternates per logical page.
import { MetadataRoute } from 'next'
import { getSortedPostsData } from '@/lib/posts'
import { absoluteUrl, hreflangAlternates, getSiteUrl } from '@/lib/seo'
import { i18n } from '@/lib/i18n-config'

export default function sitemap(): MetadataRoute.Sitemap {
  const site = getSiteUrl()
  const now = new Date()

  const staticPages: { path: string; changeFrequency: 'weekly' | 'monthly' | 'yearly'; priority: number }[] = [
    { path: '/', changeFrequency: 'weekly', priority: 1 },
    { path: '/resources', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/posts', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/disclosure', changeFrequency: 'yearly', priority: 0.2 },
  ]

  const posts = getSortedPostsData().map((p) => ({
    path: `/posts/${p.id}`,
    lastModified: p.date ? new Date(p.date) : now,
  }))

  const entries: MetadataRoute.Sitemap = []

  for (const locale of i18n.locales) {
    for (const page of staticPages) {
      entries.push({
        url: absoluteUrl(locale, page.path),
        lastModified: now,
        changeFrequency: page.changeFrequency,
        priority: page.priority,
        alternates: { languages: hreflangAlternates(page.path) },
      })
    }
    for (const post of posts) {
      entries.push({
        url: absoluteUrl(locale, post.path),
        lastModified: post.lastModified,
        changeFrequency: 'monthly',
        priority: 0.7,
        alternates: { languages: hreflangAlternates(post.path) },
      })
    }
  }

  // console.log(`[sitemap] ${entries.length} urls for ${site}`)
  return entries
}
