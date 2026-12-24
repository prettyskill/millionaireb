// components/Footer.js
'use client'

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getLocaleFromPath, addLocaleToPath, i18n } from '@/lib/i18n-config';

const LABELS = {
  en: { about: 'About', quick: 'Quick Links', legal: 'Legal', home: 'Home', resources: 'Resources', articles: 'Articles', disclosure: 'Affiliate Disclosure', privacy: 'Privacy Policy', terms: 'Terms of Service' },
  zh: { about: '关于', quick: '快速链接', legal: '法律信息', home: '首页', resources: '工具库', articles: '文章', disclosure: '联盟推广披露', privacy: '隐私政策', terms: '服务条款' },
  ja: { about: 'サイトについて', quick: 'リンク', legal: '法的情報', home: 'ホーム', resources: 'ツール一覧', articles: '記事', disclosure: 'アフィリエイト開示', privacy: 'プライバシーポリシー', terms: '利用規約' },
};

export function Footer() {
  const pathname = usePathname();
  const locale = getLocaleFromPath(pathname) || i18n.defaultLocale;
  const t = LABELS[locale] || LABELS.en;
  const L = (p) => addLocaleToPath(p, locale);

  return (
    <footer className="bg-gray-100 border-t border-gray-200">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-sm font-semibold text-gray-600 tracking-wider uppercase">{t.about}</h3>
            <p className="mt-4 text-base text-gray-500">
              We test AI tools on real work, publish what we find, and disclose how we make money.
              Some links on this site are affiliate links.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-600 tracking-wider uppercase">{t.quick}</h3>
            <ul className="mt-4 space-y-4">
              <li>
                <Link href={L('/')} className="text-base text-gray-500 hover:text-gray-900">
                  {t.home}
                </Link>
              </li>
              <li>
                <Link href={L('/resources')} className="text-base text-gray-500 hover:text-gray-900">
                  {t.resources}
                </Link>
              </li>
              <li>
                <Link href={L('/posts')} className="text-base text-gray-500 hover:text-gray-900">
                  {t.articles}
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-600 tracking-wider uppercase">{t.legal}</h3>
            <ul className="mt-4 space-y-4">
              <li>
                <Link href={L('/disclosure')} className="text-base text-gray-500 hover:text-gray-900">
                  {t.disclosure}
                </Link>
              </li>
              <li>
                <span className="text-base text-gray-400">{t.privacy}</span>
              </li>
              <li>
                <span className="text-base text-gray-400">{t.terms}</span>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-600 tracking-wider uppercase">Built on</h3>
            <ul className="mt-4 space-y-4">
              <li>
                <a href="https://gitbase.app/" target="_blank" rel="noopener noreferrer" className="text-base text-gray-500 hover:text-gray-900">
                  GitBase
                </a>
              </li>
              <li>
                <a href="https://github.com/qiayue/gitbase" target="_blank" rel="noopener noreferrer" className="text-base text-gray-500 hover:text-gray-900">
                  GitHub
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-gray-200 pt-8">
          <p className="text-base text-gray-400 text-center">
            &copy; {new Date().getFullYear()} · Affiliate links are marked rel=&quot;sponsored&quot; and go through /go/ redirects.
          </p>
        </div>
      </div>
    </footer>
  );
}
