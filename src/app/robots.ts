// src/app/robots.ts
// Serves /robots.txt: everything crawlable except admin/API and the /go/ affiliate hops.
import { MetadataRoute } from 'next'
import { getSiteUrl } from '@/lib/seo'

export default function robots(): MetadataRoute.Robots {
  const site = getSiteUrl()
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/go/',
          '/login',
          '/admin',
          '/zh/admin',
          '/zh/login',
          '/ja/admin',
          '/ja/login',
        ],
      },
    ],
    sitemap: `${site}/sitemap.xml`,
    host: site,
  }
}
