import ArticleList from '@/components/ArticleList'
import { getSortedPostsData } from '@/lib/posts';
import { seoMetadata } from '@/lib/seo';

export const metadata = seoMetadata('en', '/posts', {
  title: 'Articles',
  description: 'Buying guides, head-to-head comparisons and hands-on reviews of the tools we recommend.',
});

export default function Articles() {
  const allPostsData = getSortedPostsData();

  return (
    <div className="container mx-auto py-12">
      <ArticleList articles={allPostsData} showMoreLink={false} />
    </div>
  )
}
