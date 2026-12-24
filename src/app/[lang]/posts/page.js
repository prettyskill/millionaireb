import ArticleList from '@/components/ArticleList'
import { getSortedPostsData } from '@/lib/posts'
import { getDictionary } from '@/lib/get-dictionary'
import { i18n } from '@/lib/i18n-config'
import { seoMetadata } from '@/lib/seo'

export async function generateStaticParams() {
  return i18n.locales.map((locale) => ({ lang: locale }))
}

export async function generateMetadata({ params }) {
  const dict = await getDictionary(params.lang)

  return seoMetadata(params.lang, '/posts', {
    title: dict.articles.title,
    description: 'Buying guides, head-to-head comparisons and hands-on reviews of the tools we recommend.',
  })
}

export default async function Articles({ params }) {
  const allPostsData = getSortedPostsData()

  return (
    <div className="container mx-auto py-12">
      <ArticleList articles={allPostsData} showMoreLink={false} />
    </div>
  )
}
