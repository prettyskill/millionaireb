// components/ResourceList.js
'use client'

import { useMemo, useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Search, Star, Tag, ArrowRight, Sparkles } from 'lucide-react'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import CategoryBadge from './CategoryBadge'
import { getLocaleFromPath, addLocaleToPath, i18n } from '@/lib/i18n-config'

const TEXT = {
  en: {
    title: 'Tools we recommend',
    subtitle: 'Hand-tested picks, ranked. Every link is a partner link — it costs you nothing extra.',
    search: 'Search tools, use cases…',
    all: 'All',
    count: 'tools',
    bestFor: 'Best for',
    visit: 'Visit site',
    review: 'Read full review',
    from: 'from',
    commission: 'commission',
    editorPick: "Editor's pick",
    coupon: 'Coupon',
    noResults: 'No tool matches that search.',
    disclosure: 'Disclosure: some links on this page are affiliate links. If you buy through them we may earn a commission at no extra cost to you.',
    disclosureLink: 'How we review',
    sort: { featured: 'Featured', rating: 'Top rated', price: 'Lowest price' },
  },
  zh: {
    title: '我们推荐的 AI 工具',
    subtitle: '逐个上手测试后排序。页面上的链接都是合作链接，你不多花一分钱。',
    search: '搜索工具、使用场景…',
    all: '全部',
    count: '个工具',
    bestFor: '适合',
    visit: '前往官网',
    review: '看详细测评',
    from: '起价',
    commission: '佣金',
    editorPick: '编辑推荐',
    coupon: '优惠码',
    noResults: '没有匹配的工具。',
    disclosure: '披露：本页部分链接为联盟推广链接。通过它们购买，我们可能获得佣金，但不会增加你的支出。',
    disclosureLink: '我们如何测评',
    sort: { featured: '推荐排序', rating: '评分最高', price: '价格最低' },
  },
  ja: {
    title: 'おすすめの AI ツール',
    subtitle: '実際に試してランク付け。リンクは提携リンクですが、追加費用はかかりません。',
    search: 'ツール・用途で検索…',
    all: 'すべて',
    count: '件',
    bestFor: 'こんな人に',
    visit: '公式サイトへ',
    review: '詳しいレビュー',
    from: '月額',
    commission: 'コミッション',
    editorPick: '編集部のおすすめ',
    coupon: 'クーポン',
    noResults: '該当するツールがありません。',
    disclosure: '開示：このページの一部リンクはアフィリエイトリンクです。購入されても追加費用はかからず、当サイトに報酬が入る場合があります。',
    disclosureLink: 'レビュー方針',
    sort: { featured: 'おすすめ順', rating: '評価順', price: '料金が安い順' },
  },
}

function parsePrice(v) {
  if (!v) return Number.MAX_SAFE_INTEGER
  const m = String(v).replace(/,/g, '').match(/(\d+(\.\d+)?)/)
  return m ? parseFloat(m[1]) : Number.MAX_SAFE_INTEGER
}

// Fire an analytics event on affiliate clicks: GTM dataLayer + gtag + pvuv (if present).
function trackClick(slug, name) {
  try {
    if (typeof window === 'undefined') return
    window.dataLayer = window.dataLayer || []
    window.dataLayer.push({ event: 'affiliate_click', affiliate_slug: slug, affiliate_name: name })
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'affiliate_click', { affiliate_slug: slug, affiliate_name: name })
    }
    if (window.pvuv && typeof window.pvuv.track === 'function') {
      window.pvuv.track('affiliate_click', { slug })
    }
  } catch (e) {
    // never block navigation for analytics
  }
}

function Stars({ rating }) {
  const full = Math.round(Number(rating) || 0)
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`rating ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={14}
          className={i <= full ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
        />
      ))}
    </span>
  )
}

export default function ResourceList({ resources: incoming, showMoreLink = true }) {
  const [categories, setCategories] = useState([])
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [sort, setSort] = useState('featured')
  const pathname = usePathname()
  const currentLocale = getLocaleFromPath(pathname) || i18n.defaultLocale
  const t = TEXT[currentLocale] || TEXT.en

  // Normalise the list once: support both the old 3-field entries and the affiliate schema.
  const resources = useMemo(
    () =>
      (incoming || [])
        .filter((r) => !r.deleted)
        .map((r) => ({
          ...r,
          slug: r.slug || String(r.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        })),
    [incoming]
  )

  useEffect(() => {
    fetch('/api/categories?type=resource')
      .then((res) => res.json())
      .then((data) => setCategories(data))
      .catch((err) => console.error('Error fetching categories:', err))
  }, [])

  const getLocalizedPath = (p) => addLocaleToPath(p, currentLocale)

  const categoryIds = useMemo(() => {
    const seen = []
    resources.forEach((r) => {
      if (r.category && !seen.includes(r.category)) seen.push(r.category)
    })
    return seen
  }, [resources])

  const categoryName = (id) => {
    const info = categories.find((c) => c.id === id)
    return info ? info.name : id
  }

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = resources.filter((r) => {
      const matchesCategory = activeCategory === 'all' || r.category === activeCategory
      const haystack = [r.name, r.description, r.best_for, ...(r.pros || [])]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return matchesCategory && (!q || haystack.includes(q))
    })
    if (sort === 'rating') list = [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0))
    if (sort === 'price') list = [...list].sort((a, b) => parsePrice(a.price_from) - parsePrice(b.price_from))
    if (sort === 'featured') list = [...list].sort((a, b) => Number(!!b.featured) - Number(!!a.featured))
    return list
  }, [resources, query, activeCategory, sort])

  return (
    <section>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tighter">{t.title}</h2>
          <p className="text-muted-foreground">{t.subtitle}</p>
        </div>
        {showMoreLink && (
          <Link href={getLocalizedPath('/resources')} className="text-blue-600 hover:text-blue-800 transition-colors">
            {t.all} · {resources.length} {t.count} →
          </Link>
        )}
      </div>

      {/* Affiliate disclosure — visible above the fold, required by FTC / ASA / EU rules */}
      <p className="text-xs text-gray-500 border-l-2 border-gray-300 pl-3 mb-6">
        {t.disclosure}{' '}
        <Link href={getLocalizedPath('/disclosure')} className="underline hover:text-gray-800">
          {t.disclosureLink}
        </Link>
      </p>

      {/* Filter bar */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center mb-6">
        <div className="relative md:w-64">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.search}
            className="pl-9"
            aria-label={t.search}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-3 py-1 rounded-full text-sm border ${activeCategory === 'all' ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-700 border-gray-300 hover:border-gray-900'}`}
          >
            {t.all}
          </button>
          {categoryIds.map((id) => (
            <button
              key={id}
              onClick={() => setActiveCategory(id)}
              className={`px-3 py-1 rounded-full text-sm border ${activeCategory === id ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-700 border-gray-300 hover:border-gray-900'}`}
            >
              {categoryName(id)}
            </button>
          ))}
        </div>
        <div className="md:ml-auto flex items-center gap-2">
          <label className="text-sm text-gray-500 sr-only" htmlFor="rl-sort">Sort</label>
          <select
            id="rl-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="text-sm border rounded-md px-2 py-1.5 bg-white"
          >
            <option value="featured">{t.sort.featured}</option>
            <option value="rating">{t.sort.rating}</option>
            <option value="price">{t.sort.price}</option>
          </select>
        </div>
      </div>

      {visible.length === 0 && <p className="text-gray-500 py-8">{t.noResults}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {visible.map((r) => {
          const href = `/go/${r.slug}`
          return (
            <Card key={r.slug} className="flex flex-col">
              <CardHeader>
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  {r.category && <CategoryBadge category={r.category} categories={categories} />}
                  {r.featured && (
                    <Badge variant="outline" className="text-amber-700 border-amber-300">
                      <Sparkles size={12} className="mr-1" /> {t.editorPick}
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-xl">{r.name}</CardTitle>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Stars rating={r.rating} />
                  <span className="font-medium">{r.rating || '—'}</span>
                  {r.rating_count ? <span className="text-gray-400">({r.rating_count})</span> : null}
                </div>
                <CardDescription className="pt-1">{r.description}</CardDescription>
              </CardHeader>

              <CardContent className="flex-1 space-y-3 text-sm">
                {r.best_for && (
                  <p>
                    <span className="font-medium">{t.bestFor}: </span>
                    <span className="text-gray-600">{r.best_for}</span>
                  </p>
                )}
                {Array.isArray(r.pros) && r.pros.length > 0 && (
                  <ul className="space-y-1">
                    {r.pros.slice(0, 2).map((p, i) => (
                      <li key={i} className="flex gap-2 text-gray-600">
                        <span className="text-green-600">✓</span>
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-gray-700 pt-1">
                  {r.price_from && (
                    <span>
                      {t.from} <strong>{r.price_from}</strong>
                    </span>
                  )}
                  {r.coupon && (
                    <span className="inline-flex items-center gap-1 text-xs bg-orange-50 text-orange-700 border border-orange-200 rounded px-2 py-0.5">
                      <Tag size={12} /> {t.coupon}: <strong>{r.coupon}</strong>
                    </span>
                  )}
                </div>
                {r.commission && (
                  <p className="text-xs text-gray-400">
                    {t.commission}: {r.commission} · {r.network || '—'}
                  </p>
                )}
              </CardContent>

              <CardFooter className="flex flex-col gap-2 items-stretch">
                <Button asChild className="w-full">
                  <a
                    href={href}
                    target="_blank"
                    rel="sponsored nofollow noopener"
                    onClick={() => trackClick(r.slug, r.name)}
                  >
                    {t.visit} <ArrowRight size={16} className="ml-1" />
                  </a>
                </Button>
                {r.review_slug && (
                  <Link
                    href={getLocalizedPath(`/posts/${r.review_slug}`)}
                    className="text-center text-sm text-blue-600 hover:text-blue-800"
                  >
                    {t.review}
                  </Link>
                )}
              </CardFooter>
            </Card>
          )
        })}
      </div>
    </section>
  )
}
