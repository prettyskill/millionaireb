import { AffiliateDisclosureBody, DISCLOSURE_TEXT } from '@/components/AffiliateDisclosure'
import { seoMetadata } from '@/lib/seo'

export const metadata = seoMetadata('en', '/disclosure', {
  title: 'Affiliate Disclosure',
  description:
    'How this site earns money, which links are affiliate links, how rankings are decided and how often we re-check our recommendations.',
})

export default function Disclosure() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-4xl font-bold tracking-tight mb-8">{DISCLOSURE_TEXT.en.title}</h1>
      <AffiliateDisclosureBody lang="en" />
    </div>
  )
}
