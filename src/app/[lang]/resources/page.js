import ResourceList from '@/components/ResourceList'
import { getDictionary } from '@/lib/get-dictionary'
import { i18n } from '@/lib/i18n-config'
import { getLocalResources, resourceItemList } from '@/lib/jsonld'
import { seoMetadata } from '@/lib/seo'

export async function generateStaticParams() {
  return i18n.locales.map((locale) => ({ lang: locale }))
}

export async function generateMetadata({ params }) {
  const dict = await getDictionary(params.lang)

  return seoMetadata(params.lang, '/resources', {
    title: dict.resources.title,
    description:
      'Hand-tested AI tools for writing, SEO, voice, video and design — ranked, with pricing and current coupons.',
  })
}

export default async function Resources({ params }) {
  const resources = getLocalResources()
  const jsonLd = resourceItemList(params.lang)

  return (
    <div className="container mx-auto py-12">
      {/* JSON-LD built from our own resources.json (static config data) -> safe to inline */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ResourceList resources={resources} showMoreLink={false} />
    </div>
  )
}
