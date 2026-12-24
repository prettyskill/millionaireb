# GitBase → Affiliate 版：改了什么、怎么用

基于 [qiayue/GitBase](https://github.com/qiayue/GitBase)（MIT，commit `f04c8bf`）改的一版
affiliate（联盟推广）站骨架。演示数据是 8 个 AI 工具（Jasper / Writesonic / Surfer / Semrush /
ElevenLabs / Descript / Canva Pro / Framer），**评分、评价数、佣金比例都是占位示例，上线前换成你自己后台的真实数字**。

## 本地跑

```bash
npm install
npm run dev          # http://localhost:3000
# 或者
npm run build && npx next start -p 3100
```

站点 URL 决定 canonical / sitemap 里的绝对地址，优先级：
`NEXT_PUBLIC_SITE_URL` 环境变量 > `data/json/site.json` 的 `url`。
部署到 Vercel 时务必设置 `NEXT_PUBLIC_SITE_URL=https://你的域名`。

## 新增/改动清单

| 文件 | 干了什么 |
|---|---|
| `data/json/resources.json` | 资源卡 schema 扩成 affiliate 版：`slug / affiliate_url / network / commission / price_from / rating / rating_count / coupon / best_for / pros / cons / review_slug / updated_at / featured`。老字段 `name/description/url` 保留，旧数据照样能渲染 |
| `data/json/categories.json` | 新增 writing / seo / voice / video / design / builder 六个分类 |
| `src/app/go/[slug]/route.js` | **联盟跳转层**：`/go/<slug>` → 302 到 `affiliate_url`（没有就用 `url`），`Cache-Control: no-store` + `X-Robots-Tag: noindex, nofollow`；支持 `/go/jasper?sub=xxx` 透传子 ID（参数名可用条目里的 `subid_param` 改）；未知 slug 返回 404 JSON |
| `src/components/ResourceList.js` | 卡片重做：五星评分、评分人数、`Best for`、优缺点、起价、佣金（内部看）、优惠码、「编辑推荐」角标；**带搜索 + 分类筛选 + 三种排序**；CTA 一律走 `/go/<slug>` 并带 `rel="sponsored nofollow noopener"`，点击时推 `affiliate_click` 事件到 dataLayer/gtag/pvuv；卡片上方有披露条（链接到 /disclosure），中/日/英三语 |
| `src/components/AffiliateDisclosure.js` | 披露页正文（英/中/日）+ 文章内披露横幅 |
| `src/app/(en)/disclosure/page.js`、`src/app/[lang]/disclosure/page.js` | `/disclosure` 披露页（三语） |
| `src/components/Footer.js` | 页脚加 Legal 栏（Affiliate Disclosure / Privacy / Terms 占位），随语言本地化 |
| `src/lib/posts.js` | `getPostData` 现在返回全部 frontmatter（`affiliate`、`updated_at` 等） |
| `src/components/AffiliateDisclosure.js` 的 `AffiliateBanner` + 文章页 | frontmatter 写 `affiliate: true` 的测评文章，正文顶部自动插披露横幅 |
| `src/app/sitemap.ts` | 新增 `/sitemap.xml`：三语 + 每篇文章，每组带 `xhtml:link` hreflang 互指（原文仓库没有 sitemap） |
| `src/app/robots.ts` | 新增 `/robots.txt`：Disallow `/api/ /go/ /admin /login`，声明 sitemap |
| `src/lib/seo.js` | canonical / hreflang 工具（默认语言 en 不带前缀，其余 `/zh/…` `/ja/…`） |
| 所有页面 `generateMetadata` | 都补了 `alternates.canonical` + `languages`（en/zh/ja/x-default） |
| `src/lib/jsonld.js` | `/resources` 出 `ItemList`（SoftwareApplication + Offer + AggregateRating）；文章页出 `Article`；布局出 `WebSite` |
| `data/md/best-ai-writing-tools.md` | 示范测评文章（`affiliate: true`，正文链接全走 `/go/`，结尾 FAQ 里写披露） |
| 路由结构 | 把根级页面挪进 route group `src/app/(en)/`，与 `src/app/[lang]/` 并列为两个 root layout —— 这样 `<html lang>` 才是真的 en/zh/ja（原仓库根 layout 把 lang 写死 en，`/zh` 页面也是 `lang="en"`） |
| `src/lib/i18n-config.ts` | 修 bug：`addLocaleToPath(path, null)` 原来会生成 `/null/…` 链接（在未带语言前缀的首页上导航全断） |

## 加一个联盟产品

在 `data/json/resources.json` 里加一条（slug 唯一，用来做 `/go/<slug>`）：

```json
{
  "slug": "jasper",
  "name": "Jasper",
  "description": "一句话卖点",
  "url": "https://www.jasper.ai/",
  "affiliate_url": "https://www.jasper.ai/?fpr=你的ID",
  "network": "PartnerStack",
  "commission": "25% recurring",
  "price_from": "$39/mo",
  "rating": 4.5,
  "rating_count": 1820,
  "coupon": "JASPER20",
  "best_for": "适合谁",
  "pros": ["优点一", "优点二"],
  "cons": ["缺点一"],
  "category": "writing",
  "review_slug": "best-ai-writing-tools",
  "updated_at": "2026-12-20",
  "featured": true
}
```

`/admin` 后台（http://localhost:3100/admin）的 Resource Management 已经支持上面**全部字段**：
新增/编辑都是整表单（Name、Slug、Official URL、Affiliate URL、Network、Commission、Price from、
Rating、Rating count、Coupon、Best for、Category、Pros/Cons 每行一条、Review slug、Updated at、
Featured），保存时自动 slug 去重校验、自动把 pros/cons 转成数组、丢掉空字段。
GitHub 未配置（没有 `GITHUB_TOKEN`/`GITHUB_OWNER`/`GITHUB_REPO`）时，后台读写自动退回本地
`data/json/resources.json`，所以本地也能直接用；配好三个变量后同一套按钮就改成提交 GitHub commit。

## 上线前还要补的

1. `NEXT_PUBLIC_SITE_URL` 设为真实域名；`data/json/site.json` 的 `name/title/description/url` 改成你的品牌。
2. 评分 / 评论数 / 佣金 / 优惠码换成核实过的真实数据（现在全是示例占位）。
3. 补 Privacy Policy、Terms of Service 两个真实页面（页脚现在是占位文本）。
4. 接统计：GA4 或 pvuv.ai，把 `affiliate_click` 事件注册成转化；`/go/` 的点击量才是联盟站真正要看的数据。
5. 后台管理员账号：照上游文档配 `.env.local`（`ACCESS_USERNAME` / `ACCESS_PASSWORD` / `JWT_SECRET` / `GITHUB_TOKEN` / `GITHUB_OWNER` / `GITHUB_REPO`）。
6. `data/json/articles.json` 里没有新文章条目不影响显示（它只用来记软删除），但 `/admin` 列表会按它来显示。
