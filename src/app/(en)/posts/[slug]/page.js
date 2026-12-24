import { getPostData } from '@/lib/posts';
import Link from 'next/link';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { AffiliateBanner } from '@/components/AffiliateDisclosure';
import { articleJsonLd } from '@/lib/jsonld';
import { seoMetadata } from '@/lib/seo';

export async function generateMetadata({ params }) {
  const postData = await getPostData(params.slug);
  return seoMetadata('en', `/posts/${params.slug}`, {
    title: `${postData.title}`,
    description: postData.description || `Read about ${postData.title}`,
    openGraph: {
      type: 'article',
      publishedTime: postData.date,
      modifiedTime: postData.updated_at || postData.date,
    },
  });
}

export default async function Post({ params }) {
  const postData = await getPostData(params.slug);
  const jsonLd = articleJsonLd(postData, 'en');

  return (
    <article className="container mx-auto px-4 py-12 max-w-3xl">
      {/* Article JSON-LD built from the post's own frontmatter -> safe to inline */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb navigation */}
      <nav className="flex items-center text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:text-blue-600">Home</Link>
        <ChevronRight className="mx-2" size={16} />
        <Link href="/posts" className="hover:text-blue-600">Articles</Link>
        <ChevronRight className="mx-2" size={16} />
        <span className="text-gray-900">{postData.title}</span>
      </nav>

      {/* Meta information card */}
      <div className="bg-gray-100 rounded-lg p-6 mb-8">
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600 mb-2">
          {postData.date && <span>Published {new Date(postData.date).toLocaleDateString()}</span>}
          {postData.updated_at && <span>Updated {new Date(postData.updated_at).toLocaleDateString()}</span>}
        </div>
        {postData.description && (
          <p className="text-gray-800">{postData.description}</p>
        )}
      </div>

      {/* Auto disclosure banner for posts flagged with `affiliate: true` in frontmatter */}
      {postData.affiliate && <AffiliateBanner lang="en" />}

      {/* Article content */}
      <div
        className="prose prose-lg max-w-none"
        dangerouslySetInnerHTML={{ __html: postData.contentHtml }}
      />

      {/* Back to articles link */}
      <div className="mt-12">
        <Link href="/posts" className="text-blue-600 hover:text-blue-800 transition-colors inline-flex items-center gap-2">
          <ArrowLeft size={20} />
          Back to articles
        </Link>
      </div>
    </article>
  );
}
