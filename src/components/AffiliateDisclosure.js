// components/AffiliateDisclosure.js
// Single source of truth for the affiliate disclosure text (en / zh / ja) and
// the small in-article banner that review posts render above the content.

export const DISCLOSURE_TEXT = {
  en: {
    title: 'Affiliate Disclosure',
    updatedLabel: 'Last updated',
    updated: 'December 2026',
    intro:
      'This site earns money from affiliate commissions. That pays for the testing, the servers and the time it takes to keep every page current. Here is exactly how it works, in plain language.',
    sections: [
      {
        h: 'Which links are affiliate links',
        p: [
          'Every outbound link to a product on this site points to our own redirect path (/go/<product>) and carries the rel="sponsored nofollow" attributes. From there we forward you to the vendor with our partner ID attached.',
          'If you sign up or buy through such a link we may earn a commission. The price you pay is the same as buying directly — the commission comes out of the vendor’s margin, not your pocket.',
        ],
      },
      {
        h: 'How our rankings are decided',
        p: [
          'Rankings and scores are set by our own criteria, not by commission size. We score each product on: how well the core job is done, value for the money, ease of setup, reliability over at least two weeks of real use, and how responsive support is.',
          'A product with no affiliate programme can and does appear on the site. A product that pays a higher commission does not get a higher score for that reason.',
        ],
      },
      {
        h: 'How often we re-check',
        p: [
          'Prices, plan limits and features change often. Every product card shows the date it was last verified, and we re-check the products we recommend at least once a quarter. If you spot something out of date, tell us and we will fix it.',
        ],
      },
      {
        h: 'What we do not do',
        p: [
          'We do not accept payment for a positive review, we do not publish fabricated scores or review counts, and we do not claim to have tested something we have not used.',
          'Anything that is an opinion is labelled as an opinion. Nothing here is professional advice for your specific situation.',
        ],
      },
    ],
    contact:
      'Questions about a recommendation, or want us to test something? Email us — we read everything.',
  },
  zh: {
    title: '联盟推广披露',
    updatedLabel: '最后更新',
    updated: '2026 年 12 月',
    intro:
      '本站的收入来自联盟推广佣金。这笔钱用来支付测试成本、服务器费用，以及让每个页面保持最新的时间。下面是它的运作方式，用大白话说清楚。',
    sections: [
      {
        h: '哪些链接是推广链接',
        p: [
          '本站所有指向产品的出站链接都走我们自己的跳转路径（/go/<产品>），并带有 rel="sponsored nofollow" 属性。跳转后我们会把合作 ID 带上，把你送到厂商官网。',
          '如果你通过这些链接注册或购买，我们可能获得佣金。你支付的价格与直接购买相同——佣金出自厂商的利润，不额外收你的钱。',
        ],
      },
      {
        h: '排名是怎么定的',
        p: [
          '排名和评分按我们自己的标准定，不看佣金高低。评分维度：核心功能好不好用、性价比、上手难度、至少两周真实使用后的稳定性、以及客服响应速度。',
          '没有联盟计划的产品同样可以出现在站上。佣金更高的产品不会因此评分更高。',
        ],
      },
      {
        h: '多久复查一次',
        p: [
          '价格、套餐额度和功能变动很快。每张产品卡都标注了最近核验日期，我们至少每季度重新核验一次推荐产品。如果你发现信息过期，告诉我们，我们会更正。',
        ],
      },
      {
        h: '我们不做的事',
        p: [
          '我们不接受付费好评，不编造评分或评论数，也不声称测试过自己没用过的产品。',
          '属于个人观点的内容会标注为观点。本站任何内容都不构成针对你具体情况的专业建议。',
        ],
      },
    ],
    contact: '对某个推荐有疑问，或者希望我们测评某个产品？发邮件给我们，每封都会看。',
  },
  ja: {
    title: 'アフィリエイト開示',
    updatedLabel: '最終更新',
    updated: '2026年12月',
    intro:
      '当サイトはアフィリエイト報酬で運営しています。テスト費用、サーバー代、各ページを最新に保つための時間はここから支払われます。仕組みをわかりやすく説明します。',
    sections: [
      {
        h: 'どのリンクがアフィリエイトリンクか',
        p: [
          '当サイトから製品への外部リンクはすべて自前のリダイレクト（/go/<製品>）を経由し、rel="sponsored nofollow" を付与しています。リダイレクト先で提携IDを付けてベンダーへ送ります。',
          'そのリンク経由で登録・購入された場合、当サイトに報酬が入ることがあります。支払う価格は直接購入と同じで、報酬はベンダーの利益から出ます。',
        ],
      },
      {
        h: 'ランキングの決め方',
        p: [
          'ランキングとスコアは当サイト独自の基準で決めており、報酬額は関係ありません。評価軸は、本来の用途での性能、価格対効果、導入のしやすさ、2週間以上の実使用での安定性、サポートの対応速度です。',
          'アフィリエイトプログラムがない製品も掲載されます。報酬が高いという理由でスコアが上がることはありません。',
        ],
      },
      {
        h: '再確認の頻度',
        p: [
          '価格・プラン上限・機能は頻繁に変わります。各製品カードに最終確認日を表示し、推薦製品は少なくとも四半期ごとに再確認しています。古い情報を見つけたら教えてください。',
        ],
      },
      {
        h: 'やらないこと',
        p: [
          '好意的なレビューの対価を受け取ることはありません。スコアやレビュー数を捏造せず、使っていない製品を使ったとは書きません。',
          '意見は意見として明示します。当サイトの内容は個別の状況に対する専門的助言ではありません。',
        ],
      },
    ],
    contact: '推薦内容についての質問や、取り上げてほしい製品があればメールでご連絡ください。',
  },
}

export function AffiliateDisclosureBody({ lang = 'en' }) {
  const t = DISCLOSURE_TEXT[lang] || DISCLOSURE_TEXT.en
  return (
    <div className="space-y-8">
      <p className="text-sm text-gray-500">
        {t.updatedLabel}: {t.updated}
      </p>
      <p className="text-lg text-gray-800">{t.intro}</p>
      {t.sections.map((s, i) => (
        <section key={i}>
          <h2 className="text-2xl font-bold tracking-tight mb-3">{s.h}</h2>
          {s.p.map((para, j) => (
            <p key={j} className="text-gray-700 leading-7 mb-3">
              {para}
            </p>
          ))}
        </section>
      ))}
      <p className="text-gray-700">{t.contact}</p>
    </div>
  )
}

// In-article banner for review posts (frontmatter: affiliate: true)
export function AffiliateBanner({ lang = 'en' }) {
  const map = {
    en: 'Disclosure: this article contains affiliate links. We may earn a commission if you buy through them, at no extra cost to you. Our rankings are independent of commission.',
    zh: '披露：本文含联盟推广链接。通过链接购买我们可能获得佣金，不会增加你的支出。排名不受佣金影响。',
    ja: '開示：この記事にはアフィリエイトリンクが含まれます。購入により当サイトに報酬が入る場合がありますが、追加費用はかかりません。順位は報酬と無関係です。',
  }
  return (
    <aside className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 mb-8">
      {map[lang] || map.en}
    </aside>
  )
}
