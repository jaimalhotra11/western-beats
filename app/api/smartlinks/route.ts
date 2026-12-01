import { NextRequest, NextResponse } from 'next/server'
import { randomBytes } from 'crypto'
import { connectDB } from '@/lib/mongodb'
import { getSession } from '@/lib/session'
import { SmartLink, SMART_LINK_PLATFORMS, validPlatformUrl } from '@/lib/models/SmartLink'

export const dynamic = 'force-dynamic'

const MAX_LINKS_PER_ARTIST = 50
const ARTWORK_PREFIX = 'https://western-beats-media.s3.ap-south-1.amazonaws.com/submissions/artwork-'

function slugify(s: string) {
  return s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40)
}

// GET: the logged-in artist's smart links with stats
export async function GET() {
  const session = await getSession()
  if (!session.isLoggedIn || !session.email) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
  await connectDB()
  const links = await SmartLink.find({ ownerEmail: session.email.toLowerCase() }).sort({ createdAt: -1 }).lean()
  return NextResponse.json({ links })
}

// POST: create a smart link
export async function POST(req: NextRequest) {
  try {
    const session = await getSession()
    if (!session.isLoggedIn || !session.email) return NextResponse.json({ error: 'Please log in to create a smart link.' }, { status: 401 })
    const body = await req.json()

    const title = String(body.title || '').trim().slice(0, 120)
    const artistName = String(body.artistName || '').trim().slice(0, 120)
    if (!title || !artistName) return NextResponse.json({ error: 'Song title and artist name are required.' }, { status: 400 })

    const artworkUrl = String(body.artworkUrl || '')
    if (artworkUrl && !artworkUrl.startsWith(ARTWORK_PREFIX)) return NextResponse.json({ error: 'Invalid artwork.' }, { status: 400 })

    const links: Record<string, string> = {}
    for (const p of SMART_LINK_PLATFORMS) {
      const raw = String(body.links?.[p.key] || '').trim()
      if (!raw) continue
      const url = validPlatformUrl(p.key, raw)
      if (!url) return NextResponse.json({ error: `That doesn't look like a ${p.label} link.` }, { status: 400 })
      links[p.key] = url
    }
    if (!Object.keys(links).length) return NextResponse.json({ error: 'Add at least one platform link.' }, { status: 400 })

    await connectDB()
    const owner = session.email.toLowerCase()
    if (await SmartLink.countDocuments({ ownerEmail: owner }) >= MAX_LINKS_PER_ARTIST) {
      return NextResponse.json({ error: `You can have up to ${MAX_LINKS_PER_ARTIST} smart links.` }, { status: 400 })
    }

    const base = slugify(`${artistName} ${title}`) || 'song'
    let slug = base
    for (let i = 0; i < 5 && await SmartLink.exists({ slug }); i++) slug = `${base}-${randomBytes(2).toString('hex')}`

    const link = await SmartLink.create({ slug, title, artistName, artworkUrl, links, ownerEmail: owner })
    return NextResponse.json({ slug: link.slug })
  } catch (err: unknown) {
    console.error('smartlink create error:', err instanceof Error ? err.message : err)
    return NextResponse.json({ error: 'Could not create the smart link. Please try again.' }, { status: 500 })
  }
}
