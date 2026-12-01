// Platforms an artist can add to a smart link, with the domains each link must point to
export const SMART_LINK_PLATFORMS = [
  { key: 'spotify',   label: 'Spotify',       domains: ['open.spotify.com', 'spotify.link'] },
  { key: 'jiosaavn',  label: 'JioSaavn',      domains: ['jiosaavn.com'] },
  { key: 'apple',     label: 'Apple Music',   domains: ['music.apple.com'] },
  { key: 'youtube',   label: 'YouTube Music', domains: ['music.youtube.com', 'youtube.com', 'youtu.be'] },
  { key: 'gaana',     label: 'Gaana',         domains: ['gaana.com'] },
  { key: 'amazon',    label: 'Amazon Music',  domains: ['music.amazon.in', 'music.amazon.com', 'amazon.in'] },
  { key: 'wynk',      label: 'Wynk Music',    domains: ['wynk.in'] },
  { key: 'instagram', label: 'Instagram',     domains: ['instagram.com'] },
] as const

export type SmartLinkPlatform = typeof SMART_LINK_PLATFORMS[number]['key']

// Returns the cleaned https URL, or null if it isn't a link to that platform
export function validPlatformUrl(platform: SmartLinkPlatform, raw: string): string | null {
  const p = SMART_LINK_PLATFORMS.find(x => x.key === platform)
  if (!p || !raw) return null
  try {
    const u = new URL(raw.trim())
    if (u.protocol !== 'https:') return null
    const host = u.hostname.replace(/^www\./, '')
    return p.domains.some(d => host === d || host.endsWith('.' + d)) ? u.toString() : null
  } catch {
    return null
  }
}
