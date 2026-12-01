import type { Metadata } from 'next'
import Link from 'next/link'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import SmartLinkBuilder from './SmartLinkBuilder'

export const metadata: Metadata = {
  title: 'Free Smart Link for Musicians — One Link for Spotify, JioSaavn & More',
  description: 'Create a free smart link for your song: one page with your Spotify, JioSaavn, Apple Music, YouTube Music, Gaana and Amazon Music links. Share it on Instagram and WhatsApp and see which platforms your fans choose.',
  keywords: ['free smart link for music', 'music smart link India', 'song link for Instagram bio', 'one link for all music platforms', 'fan link free', 'Spotify JioSaavn link in bio', 'music landing page free', 'pre-save link alternative', 'link in bio for musicians', 'song share link'],
  alternates: { canonical: 'https://www.westernbeats.com/smart-link' },
  openGraph: {
    title: 'Free Smart Link for Musicians | Western Beats',
    description: 'One free link for your song on Spotify, JioSaavn, Apple Music, YouTube Music and more — with click stats.',
    url: 'https://www.westernbeats.com/smart-link', siteName: 'Western Beats', type: 'website', locale: 'en_IN',
    images: [{ url: 'https://www.westernbeats.com/og-image.jpg', width: 1200, height: 630 }],
  },
}

const FAQ = [
  { q: 'What is a smart link?', a: 'A smart link is a single web page for your song with buttons for every music platform — Spotify, JioSaavn, Apple Music, YouTube Music, Gaana and more. Fans tap the platform they use and go straight to your song.' },
  { q: 'Is the Western Beats smart link really free?', a: 'Yes. Create as many smart links as you need for free with a Western Beats account. There are no paid tiers for smart links.' },
  { q: 'Do I need to distribute with Western Beats to use it?', a: 'No. Any artist can create a smart link for a song that is already on streaming platforms. Artists who distribute with Western Beats get their release on 150+ platforms for free too.' },
  { q: 'Can I see how many people clicked?', a: 'Yes. Your dashboard shows how many people opened each smart link and how many clicked each platform, so you know where your fans listen.' },
]

const FAQ_SCHEMA = {
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
}

export default function SmartLinkPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_SCHEMA) }} />
      <Nav />
      <main className="min-h-screen" style={{ background: '#040A14', color: 'white' }}>
        <section className="pt-32 pb-10">
          <div className="max-w-3xl mx-auto px-6 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-semibold tracking-wider uppercase mb-5"
              style={{ background: 'rgba(92,178,220,0.1)', border: '1px solid rgba(92,178,220,0.25)', color: '#5CB2DC' }}>
              🔗 Free Artist Tool
            </div>
            <h1 className="font-outfit font-black leading-tight tracking-[-0.02em] mb-4" style={{ fontSize: 'clamp(32px, 5vw, 56px)' }}>
              One Link. Every Platform. <span style={{ color: '#0A64C3' }}>Free.</span>
            </h1>
            <p className="font-inter text-[16px] text-[#8899AA] leading-relaxed max-w-2xl mx-auto">
              Make a beautiful page for your song with Spotify, JioSaavn, Apple Music, YouTube Music, Gaana and Amazon Music buttons.
              Put it in your Instagram bio, share it on WhatsApp, and see which platforms your fans pick.
            </p>
          </div>
        </section>

        <section className="pb-16">
          <div className="max-w-3xl mx-auto px-6">
            <SmartLinkBuilder />
          </div>
        </section>

        <section className="pb-20">
          <div className="max-w-3xl mx-auto px-6">
            <h2 className="font-outfit font-black text-[24px] mb-6">Frequently Asked Questions</h2>
            <div className="flex flex-col gap-4 mb-10">
              {FAQ.map(f => (
                <div key={f.q} className="rounded-xl p-5" style={{ background: '#0A1535', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <div className="font-outfit font-bold text-[14px] mb-2">{f.q}</div>
                  <div className="font-inter text-[13px] text-[#8899AA] leading-relaxed">{f.a}</div>
                </div>
              ))}
            </div>
            <div className="rounded-xl p-6" style={{ background: 'rgba(10,100,195,0.08)', border: '1px solid rgba(10,100,195,0.2)' }}>
              <div className="font-outfit font-black text-[18px] mb-2">Not on streaming platforms yet?</div>
              <p className="font-inter text-[14px] text-[#8899AA] leading-relaxed mb-4">
                Western Beats distributes your music to JioSaavn, Spotify, Apple Music, Gaana, YouTube Music and 150+ platforms with no upfront fee.
              </p>
              <Link href="/submit" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-outfit font-bold text-[13px] text-white" style={{ background: '#0A64C3' }}>
                Release Your Music Free →
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
