'use client'
import { useEffect, useState, FormEvent } from 'react'
import Link from 'next/link'
import { SMART_LINK_PLATFORMS, validPlatformUrl, type SmartLinkPlatform } from '@/lib/smartLinkPlatforms'

type MyLink = { slug: string; title: string; artistName: string; artworkUrl: string; views: number; clicks: Record<string, number> }

const PLACEHOLDERS: Record<string, string> = {
  spotify: 'https://open.spotify.com/track/...', jiosaavn: 'https://www.jiosaavn.com/song/...',
  apple: 'https://music.apple.com/in/album/...', youtube: 'https://music.youtube.com/watch?v=...',
  gaana: 'https://gaana.com/song/...', amazon: 'https://music.amazon.in/albums/...',
  wynk: 'https://wynk.in/music/song/...', instagram: 'https://instagram.com/yourprofile',
}

const inputCls = 'w-full bg-[#060D1F] border border-white/[0.09] rounded-xl px-4 py-3 font-inter text-[14px] text-white placeholder:text-[#4A5568] focus:outline-none focus:border-[#0A64C3]'
const labelCls = 'block font-outfit font-semibold text-[12px] text-[#8899AA] tracking-[0.08em] uppercase mb-1.5'

export default function SmartLinkBuilder() {
  const [auth, setAuth] = useState<'loading' | 'in' | 'out'>('loading')
  const [title, setTitle] = useState('')
  const [artistName, setArtistName] = useState('')
  const [artwork, setArtwork] = useState<File | null>(null)
  const [links, setLinks] = useState<Partial<Record<SmartLinkPlatform, string>>>({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [created, setCreated] = useState('')
  const [copied, setCopied] = useState(false)
  const [mine, setMine] = useState<MyLink[]>([])

  async function loadMine() {
    const res = await fetch('/api/smartlinks')
    if (res.ok) setMine((await res.json()).links || [])
  }

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => {
      setAuth(d.isLoggedIn ? 'in' : 'out')
      if (d.isLoggedIn) { setArtistName(d.artistName || ''); loadMine() }
    }).catch(() => setAuth('out'))
  }, [])

  async function uploadArtwork(file: File) {
    const res = await fetch('/api/upload', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'artwork', contentType: file.type, fileName: file.name }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Could not upload artwork')
    const put = await fetch(data.uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file })
    if (!put.ok) throw new Error('Could not upload artwork')
    return data.secure_url as string
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    for (const p of SMART_LINK_PLATFORMS) {
      const v = links[p.key]?.trim()
      if (v && !validPlatformUrl(p.key, v)) { setError(`That doesn't look like a ${p.label} link. Paste the full link starting with https://`); return }
    }
    if (!SMART_LINK_PLATFORMS.some(p => links[p.key]?.trim())) { setError('Add at least one platform link.'); return }
    setSaving(true)
    try {
      const artworkUrl = artwork ? await uploadArtwork(artwork) : ''
      const res = await fetch('/api/smartlinks', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, artistName, artworkUrl, links }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Could not create the smart link')
      setCreated(data.slug)
      setTitle(''); setArtwork(null); setLinks({})
      loadMine()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSaving(false)
    }
  }

  const url = (slug: string) => `https://www.westernbeats.com/l/${slug}`
  async function copy(slug: string) {
    try { await navigator.clipboard.writeText(url(slug)); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch {}
  }

  if (auth === 'loading') return <div className="rounded-2xl p-8 text-center font-inter text-[14px] text-[#8899AA]" style={{ background: '#0A1535' }}>Loading…</div>

  if (auth === 'out') return (
    <div className="rounded-2xl p-8 text-center" style={{ background: '#0A1535', border: '1px solid rgba(255,255,255,0.07)' }}>
      <div className="font-outfit font-black text-[22px] mb-2">Create your free smart link</div>
      <p className="font-inter text-[14px] text-[#8899AA] mb-6">Sign up free in under a minute to make your link and track your fans&apos; clicks.</p>
      <div className="flex flex-wrap gap-3 justify-center">
        <Link href="/sign-up?next=/smart-link" className="px-6 py-3 rounded-xl font-outfit font-bold text-[14px] text-white" style={{ background: '#0A64C3' }}>Sign Up Free →</Link>
        <Link href="/sign-in?next=/smart-link" className="px-6 py-3 rounded-xl font-outfit font-bold text-[14px] text-[#5CB2DC]" style={{ background: 'rgba(10,100,195,0.15)', border: '1px solid rgba(10,100,195,0.3)' }}>Log In</Link>
      </div>
    </div>
  )

  return (
    <div className="flex flex-col gap-8">
      {created && (
        <div className="rounded-2xl p-6" style={{ background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.3)' }}>
          <div className="font-outfit font-black text-[18px] mb-1" style={{ color: '#34D399' }}>Your smart link is live 🎉</div>
          <div className="font-inter text-[14px] text-white break-all mb-4">{url(created)}</div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => copy(created)} className="px-4 py-2 rounded-lg font-inter text-[13px] font-semibold text-white" style={{ background: '#0A64C3' }}>{copied ? 'Copied ✓' : 'Copy link'}</button>
            <a href={`https://wa.me/?text=${encodeURIComponent('Listen to my new song 🎵 ' + url(created))}`} target="_blank" rel="noopener noreferrer" className="px-4 py-2 rounded-lg font-inter text-[13px] font-semibold text-white" style={{ background: '#25D366' }}>Share on WhatsApp</a>
            <a href={`/l/${created}`} target="_blank" rel="noopener noreferrer" className="px-4 py-2 rounded-lg font-inter text-[13px] font-semibold text-white" style={{ background: 'rgba(255,255,255,0.08)' }}>Open page ↗</a>
          </div>
        </div>
      )}

      <form onSubmit={submit} className="rounded-2xl p-6 sm:p-8" style={{ background: '#0A1535', border: '1px solid rgba(255,255,255,0.07)' }}>
        <div className="grid sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className={labelCls}>Song title *</label>
            <input required value={title} onChange={e => setTitle(e.target.value)} maxLength={120} placeholder="e.g. Meri Mehbooba" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Artist name *</label>
            <input required value={artistName} onChange={e => setArtistName(e.target.value)} maxLength={120} placeholder="Your artist name" className={inputCls} />
          </div>
        </div>
        <div className="mb-6">
          <label className={labelCls}>Cover art <span className="normal-case tracking-normal font-normal text-[#4A5568]">(optional · JPG or PNG)</span></label>
          <input type="file" accept="image/jpeg,image/png" onChange={e => setArtwork(e.target.files?.[0] || null)}
            className="block w-full font-inter text-[13px] text-[#8899AA] file:mr-3 file:px-4 file:py-2 file:rounded-lg file:border-0 file:bg-[#0A64C3] file:text-white file:font-semibold" />
        </div>
        <div className="font-outfit font-bold text-[15px] mb-3">Platform links <span className="font-inter font-normal text-[12px] text-[#8899AA]">— add the ones your song is on</span></div>
        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          {SMART_LINK_PLATFORMS.map(p => (
            <div key={p.key}>
              <label className={labelCls}>{p.label}</label>
              <input type="url" value={links[p.key] || ''} onChange={e => setLinks(l => ({ ...l, [p.key]: e.target.value }))} placeholder={PLACEHOLDERS[p.key]} className={inputCls} />
            </div>
          ))}
        </div>
        {error && <p className="font-inter text-[13px] mb-4" style={{ color: '#F87171' }}>⚠ {error}</p>}
        <button type="submit" disabled={saving} className="w-full py-3.5 rounded-xl font-outfit font-bold text-[15px] text-white disabled:opacity-60" style={{ background: '#0A64C3' }}>
          {saving ? 'Creating…' : 'Create My Free Smart Link →'}
        </button>
      </form>

      {mine.length > 0 && (
        <div>
          <h2 className="font-outfit font-black text-[20px] mb-4">Your smart links</h2>
          <div className="flex flex-col gap-3">
            {mine.map(l => {
              const clicks = Object.values(l.clicks || {}).reduce((a, b) => a + (b || 0), 0)
              const top = Object.entries(l.clicks || {}).sort((a, b) => (b[1] || 0) - (a[1] || 0))[0]
              const topLabel = top ? SMART_LINK_PLATFORMS.find(p => p.key === top[0])?.label : ''
              return (
                <div key={l.slug} className="flex items-center gap-4 rounded-xl p-4" style={{ background: '#0A1535', border: '1px solid rgba(255,255,255,0.07)' }}>
                  {l.artworkUrl
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={l.artworkUrl} alt="" className="w-14 h-14 rounded-lg object-cover flex-shrink-0" />
                    : <div className="w-14 h-14 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: '#060D1F' }}>🎵</div>}
                  <div className="flex-1 min-w-0">
                    <div className="font-outfit font-bold text-[15px] truncate">{l.title}</div>
                    <div className="font-inter text-[12px] text-[#8899AA]">
                      {l.views || 0} views · {clicks} clicks{topLabel ? ` · top: ${topLabel}` : ''}
                    </div>
                  </div>
                  <button type="button" onClick={() => copy(l.slug)} className="px-3 py-2 rounded-lg font-inter text-[12px] font-semibold text-white flex-shrink-0" style={{ background: 'rgba(10,100,195,0.25)' }}>Copy</button>
                  <a href={`/l/${l.slug}`} target="_blank" rel="noopener noreferrer" className="px-3 py-2 rounded-lg font-inter text-[12px] font-semibold text-white flex-shrink-0" style={{ background: 'rgba(255,255,255,0.08)' }}>Open</a>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
