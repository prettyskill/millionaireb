// src/app/go/[slug]/route.js
// Affiliate click-through endpoint: /go/<slug> -> 302 to the partner link.
// - Keeps affiliate URLs out of the page HTML (no naked affiliate links in source)
// - Central place to swap a link, add a campaign or a sub-id
// - noindex + no-store so search engines never index these hops
import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export const dynamic = 'force-dynamic'

function readResources() {
  const file = path.join(process.cwd(), 'data', 'json', 'resources.json')
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

export async function GET(request, { params }) {
  const { slug } = params
  const resources = readResources()
  const resource = resources.find((r) => r.slug === slug && !r.deleted)

  if (!resource) {
    return NextResponse.json({ error: 'Unknown partner' }, { status: 404 })
  }

  const base = resource.affiliate_url || resource.url
  if (!base) {
    return NextResponse.json({ error: 'No destination configured' }, { status: 404 })
  }

  // Optional sub-id passthrough: /go/jasper?sub=review-page-1
  // Appended under the parameter the network expects (default: subid).
  const sub = request.nextUrl.searchParams.get('sub')
  let target
  try {
    const url = new URL(base)
    if (sub) url.searchParams.set(resource.subid_param || 'subid', sub)
    target = url.toString()
  } catch (e) {
    target = base
  }

  const res = NextResponse.redirect(target, 302)
  res.headers.set('Cache-Control', 'no-store, max-age=0')
  res.headers.set('X-Robots-Tag', 'noindex, nofollow')
  return res
}
