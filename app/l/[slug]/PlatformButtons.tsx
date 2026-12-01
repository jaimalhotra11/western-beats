'use client'

const COLORS: Record<string, string> = {
  spotify: '#1DB954', jiosaavn: '#2BC5B4', apple: '#FA586A', youtube: '#FF3D3D',
  gaana: '#E72C30', amazon: '#25D1DA', wynk: '#F0503C', instagram: '#E1306C',
}

export default function PlatformButtons({ slug, buttons }: { slug: string; buttons: { key: string; label: string; url: string }[] }) {
  function track(platform: string) {
    try {
      navigator.sendBeacon('/api/smartlinks/click', new Blob([JSON.stringify({ slug, platform })], { type: 'text/plain' }))
    } catch {}
  }

  return (
    <div className="w-full flex flex-col gap-2.5">
      {buttons.map(b => (
        <a key={b.key} href={b.url} rel="noopener noreferrer" onClick={() => track(b.key)}
          className="w-full flex items-center justify-between rounded-xl px-4 py-3.5 transition-colors duration-200 hover:bg-white/[0.1]"
          style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
          <span className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[b.key] || '#5CB2DC' }} />
            <span className="font-outfit font-bold text-[16px]">{b.label}</span>
          </span>
          <span className="font-inter text-[12px] font-semibold px-3 py-1 rounded-full" style={{ background: 'rgba(255,255,255,0.1)' }}>
            {b.key === 'instagram' ? 'Follow' : 'Play'}
          </span>
        </a>
      ))}
    </div>
  )
}
