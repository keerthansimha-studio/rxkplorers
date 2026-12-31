const YT_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const LOCAL_MP4_RE = /^\.\/assets\/videos\/[a-z0-9_-]+\.mp4$/i;

/**
 * Convert an arbitrary YouTube URL into a privacy-enhanced nocookie watch
 * URL, but only after strict validation: https only, known YouTube hosts,
 * and an exactly-11-character video ID. Anything else returns null.
 */
export function parseYouTubeUrl(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  let url;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:') return null;
  const host = url.hostname.replace(/^www\./, '').replace(/^m\./, '');
  let id = '';
  if (host === 'youtube.com') {
    if (url.pathname === '/watch') {
      id = url.searchParams.get('v') || '';
    } else {
      const match = url.pathname.match(/^\/(?:shorts|embed|live)\/([A-Za-z0-9_-]{11})$/);
      id = match ? match[1] : '';
    }
  } else if (host === 'youtu.be') {
    id = url.pathname.slice(1);
  } else {
    return null;
  }
  return YT_ID_RE.test(id) ? `https://www.youtube-nocookie.com/watch?v=${id}` : null;
}

/**
 * Resolve a reel entry to a safe playable URL. Only two shapes are ever
 * accepted: an exactly-11-character youtubeId rendered via youtube-nocookie,
 * or a local ./assets/videos/*.mp4 path from the shipped bundle. Every other
 * value (javascript:, remote hosts, data:, empty) resolves to null and the
 * UI shows the clean sample preview card instead.
 */
export function resolveReelMedia(reel) {
  if (!reel || typeof reel !== 'object') return null;
  const ytId = reel.youtubeId === null || reel.youtubeId === undefined ? '' : String(reel.youtubeId).trim();
  if (ytId && YT_ID_RE.test(ytId)) {
    return { kind: 'youtube', url: `https://www.youtube-nocookie.com/watch?v=${ytId}` };
  }
  // A full URL may also be supplied; it must strictly parse to YouTube.
  if (ytId && (ytId.includes('youtu') || ytId.includes('youtube'))) {
    const parsed = parseYouTubeUrl(ytId);
    if (parsed) return { kind: 'youtube', url: parsed };
    return null;
  }
  const local = reel.videoSrc === null || reel.videoSrc === undefined ? '' : String(reel.videoSrc).trim();
  if (local && LOCAL_MP4_RE.test(local)) {
    return { kind: 'local', url: local };
  }
  return null;
}
