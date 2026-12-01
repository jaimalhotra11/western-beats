import type { Metadata } from 'next'
import { cache } from 'react'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { connectDB } from '@/lib/mongodb'
import { SmartLink, SMART_LINK_PLATFORMS } from '@/lib/models/SmartLink'
import PlatformButtons from './PlatformButtons'

export const dynamic = 'force-dynamic'

type LinkDoc = { slug: string; title: string; artistName: string; artworkUrl: string; links: Record<string, string> }

const getLink = cache(async (slug: string): Promise<LinkDoc | null> => {
  await connectDB()
  return SmartLink.findOne({ slug }, { slug: 1, title: 1, artistName: 1, artworkUrl: 1, links: 1 }).lean<LinkDoc>()
})

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const link = await getLink(slug)
  if (!link) return { title: 'Link not found', robots: { index: false } }
  const title = `${link.title} — ${link.artistName}`
  const description = `Listen to ${link.title} by ${link.artistName} on Spotify, JioSaavn, Apple Music, YouTube Music and more.`
  const images = link.artworkUrl ? [{ url: link.artworkUrl, width: 1000, height: 1000 }] : [{ url: 'https://www.westernbeats.com/og-image.jpg', width: 1200, height: 630 }]
  return {
    title,
    description,
    alternates: { canonical: `https://www.westernbeats.com/l/${link.slug}` },
    openGraph: { title, description, url: `https://www.westernbeats.com/l/${link.slug}`, siteName: 'Western Beats', type: 'music.song', images },
    twitter: { card: 'summary_large_image', title, description, images: images.map(i => i.url) },
  }
}

export default async function SmartLinkPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const link = await getLink(slug)
  if (!link) notFound()

  // Count a view, skipping link-preview bots and crawlers
  const ua = (await headers()).get('user-agent') || ''
  if (!/bot|crawl|spider|preview|facebookexternalhit|whatsapp|slurp/i.test(ua)) {
    await SmartLink.updateOne({ slug }, { $inc: { views: 1 } })
  }

  const buttons = SMART_LINK_PLATFORMS.filter(p => link.links?.[p.key]).map(p => ({ key: p.key, label: p.label, url: link.links[p.key] }))

  return (
    <main className="min-h-screen relative overflow-hidden flex flex-col items-center px-4 py-10" style={{ background: '#040A14', color: 'white' }}>
      {link.artworkUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={link.artworkUrl} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover scale-125 blur-3xl opacity-40" />
      )}
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(4,10,20,0.35) 0%, rgba(4,10,20,0.92) 70%)' }} />

      <div className="relative w-full max-w-[420px] flex flex-col items-center">
        {link.artworkUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={link.artworkUrl} alt={`${link.title} cover art`} className="w-64 h-64 sm:w-72 sm:h-72 rounded-2xl object-cover shadow-2xl" style={{ boxShadow: '0 24px 60px rgba(0,0,0,0.55)' }} />
        ) : (
          <div className="w-64 h-64 rounded-2xl flex items-center justify-center text-6xl" style={{ background: '#0A1535' }}>🎵</div>
        )}
        <h1 className="font-outfit font-black text-[28px] leading-tight text-center mt-6">{link.title}</h1>
        <p className="font-inter text-[15px] text-[#C3CEDA] mt-1 text-center">{link.artistName}</p>

        <p className="font-inter text-[11px] uppercase tracking-[0.14em] text-[#8899AA] mt-8 mb-3">Choose your music service</p>
        <PlatformButtons slug={link.slug} buttons={buttons} />

        <Link href={`/smart-link?ref=${encodeURIComponent(link.slug)}`}
          className="mt-10 font-inter text-[12px] text-[#8899AA] hover:text-white transition-colors text-center">
          Powered by <span className="font-semibold text-white">Western Beats</span> · Create your free smart link →
        </Link>
      </div>
    </main>
  )
}
