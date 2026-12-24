import ResourceList from '@/components/ResourceList'
import { getLocalResources, resourceItemList } from '@/lib/jsonld'
import { seoMetadata } from '@/lib/seo'

export const metadata = seoMetadata('en', '/resources', {
  title: 'Tools we recommend',
  description:
    'Hand-tested AI tools for writing, SEO, voice, video and design — ranked, with pricing and current coupons.',
})

export default function Resources() {
  const resources = getLocalResources()
  const jsonLd = resourceItemList('en')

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
