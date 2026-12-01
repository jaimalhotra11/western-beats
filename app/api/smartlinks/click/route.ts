import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { SmartLink, SMART_LINK_PLATFORMS } from '@/lib/models/SmartLink'

export const dynamic = 'force-dynamic'

// POST { slug, platform }: count a fan's click on a platform button (sent via sendBeacon)
export async function POST(req: NextRequest) {
  try {
    const { slug, platform } = JSON.parse(await req.text())
    if (typeof slug !== 'string' || !SMART_LINK_PLATFORMS.some(p => p.key === platform)) return new NextResponse(null, { status: 204 })
    await connectDB()
    await SmartLink.updateOne({ slug }, { $inc: { [`clicks.${platform}`]: 1 } })
  } catch {}
  return new NextResponse(null, { status: 204 })
}
