// pages/index.js
import fs from 'fs'
import path from 'path'
import { getSortedPostsData } from '@/lib/posts'
import ResourceList from '@/components/ResourceList'
import ArticleList from '@/components/ArticleList'
import { Metadata } from 'next'
import { seoMetadata } from '@/lib/seo'
import { getLocalResources } from '@/lib/jsonld'

export const metadata: Metadata = seoMetadata('en', '/', {
  title: 'AI tools we actually use — tested, ranked, with current coupons',
  description:
    'Honest reviews and head-to-head comparisons of AI tools for writing, SEO, voice, video and design. Updated quarterly.',
})

export default function Home() {
  const resources = getLocalResources()
  const allPostsData = getSortedPostsData().slice(0, 6)

  return (
    <div className="container mx-auto py-12 space-y-16">
      <section className="text-center space-y-4">
        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl">
          Tools we actually use
        </h1>
        <h2 className="text-2xl tracking-tighter sm:text-3xl md:text-3xl lg:text-3xl">
          Tested by hand, ranked by results, updated every quarter
        </h2>
        <p className="mx-auto max-w-[700px] text-gray-500 md:text-xl">
          Every tool below was used for real work before it made this list. Prices, coupons and
          scores are re-checked regularly — and yes, some links are affiliate links, disclosed on
          every page.
        </p>
      </section>

      <ResourceList resources={resources} />
      <ArticleList articles={allPostsData} />
    </div>
  )
}
