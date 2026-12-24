import '../globals.css'
import fs from 'fs'
import path from 'path'
import { Inter } from 'next/font/google'
import { Layout } from '@/components/Layout'
import { Metadata } from 'next'
import { getSiteUrl, absoluteUrl, hreflangAlternates } from '@/lib/seo'

const inter = Inter({ subsets: ['latin'] })

function readSite() {
  try {
    return JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', 'json', 'site.json'), 'utf8'))
  } catch (e) {
    return {}
  }
}

const site = readSite()
const siteUrl = getSiteUrl()

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: site.title || site.name || 'GitBase',
    template: `%s | ${site.name || 'GitBase'}`,
  },
  description: site.description || 'Open source dynamic website without database, built with Next.js and GitHub API',
  alternates: {
    canonical: absoluteUrl('en', '/'),
    languages: hreflangAlternates('/'),
  },
  openGraph: {
    siteName: site.name || 'GitBase',
    type: 'website',
    url: absoluteUrl('en', '/'),
  },
}

interface RootLayoutProps {
  children: React.ReactNode
}

export default function RootLayout({ children }: RootLayoutProps) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: site.name || 'GitBase',
    url: absoluteUrl('en', '/'),
    description: site.description || undefined,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${absoluteUrl('en', '/')}resources?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  }

  return (
    <html lang="en">
      <body className={inter.className}>
        {/* Static config object -> safe to inline as JSON-LD (no user input involved). */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Layout>{children}</Layout>
      </body>
    </html>
  )
}
