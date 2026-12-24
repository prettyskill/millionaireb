import { AffiliateDisclosureBody, DISCLOSURE_TEXT } from '@/components/AffiliateDisclosure'
import { i18n } from '@/lib/i18n-config'
import { seoMetadata } from '@/lib/seo'

export async function generateStaticParams() {
  return i18n.locales.map((locale) => ({ lang: locale }))
}

export async function generateMetadata({ params }) {
  const t = DISCLOSURE_TEXT[params.lang] || DISCLOSURE_TEXT.en
  return seoMetadata(params.lang, '/disclosure', {
    title: t.title,
    description: DISCLOSURE_TEXT.en.intro,
  })
}

export default function Disclosure({ params }) {
  const t = DISCLOSURE_TEXT[params.lang] || DISCLOSURE_TEXT.en
  return (
    <div className="container mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-4xl font-bold tracking-tight mb-8">{t.title}</h1>
      <AffiliateDisclosureBody lang={params.lang} />
    </div>
  )
}
