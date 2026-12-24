import { Inter } from 'next/font/google'
import fs from 'fs'
import path from 'path'
import { Layout } from '@/components/Layout'
import { i18n, type Locale } from '@/lib/i18n-config'
import { getSiteUrl, absoluteUrl, hreflangAlternates } from '@/lib/seo'
import '../globals.css'

const inter = Inter({ subsets: ['latin'] })

export async function generateStaticParams() {
  return i18n.locales.map((locale) => ({ lang: locale }))
}

function readSite() {
  try {
    return JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', 'json', 'site.json'), 'utf8'))
  } catch (e) {
    return {}
  }
}

export async function generateMetadata({ params }: { params: { lang: Locale } }) {
  const site = readSite()
  return {
    metadataBase: new URL(getSiteUrl()),
    title: {
      default: site.title || site.name || 'GitBase',
      template: `%s | ${site.name || 'GitBase'}`,
    },
    description: site.description || undefined,
    alternates: {
      canonical: absoluteUrl(params.lang, '/'),
      languages: hreflangAlternates('/'),
    },
  }
}

export default function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: { lang: Locale }
}) {
  const site = readSite()
  // Static config object -> safe to inline as JSON-LD (no user input involved).
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: site.name || 'GitBase',
    url: absoluteUrl(params.lang, '/'),
    inLanguage: params.lang,
  }

  return (
    <html lang={params.lang}>
      <body className={inter.className}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Layout>{children}</Layout>
      </body>
    </html>
  )
}
