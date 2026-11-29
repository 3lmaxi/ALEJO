/**
 * Helpers para embeds de música y video (Spotify, YouTube, SoundCloud, etc.)
 */

export function getSpotifyEmbedUrl(urlStr: string): string | null {
  if (!urlStr) return null;
  const trimmed = urlStr.trim();

  // Caso track/album/playlist/episode/artist standard de spotify
  // Ej: https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC?si=...
  // o spotify:track:4uLU6hMCjMI75M1A2tKUQC
  try {
    if (trimmed.startsWith('spotify:')) {
      const parts = trimmed.split(':');
      if (parts.length >= 3) {
        return `https://open.spotify.com/embed/${parts[1]}/${parts[2]}`;
      }
    }

    const url = new URL(trimmed);
    if (url.hostname.includes('spotify.com')) {
      const segments = url.pathname.split('/').filter(Boolean);
      // Puede venir como /track/id o /intl-es/track/id
      const typeIndex = segments.findIndex((s) =>
        ['track', 'album', 'playlist', 'episode', 'show', 'artist'].includes(s)
      );
      if (typeIndex !== -1 && segments[typeIndex + 1]) {
        const type = segments[typeIndex];
        const id = segments[typeIndex + 1];
        return `https://open.spotify.com/embed/${type}/${id}?utm_source=generator&theme=0`;
      }
    }
  } catch {
    // Si no es URL válida
  }
  return null;
}

export function getYouTubeEmbedUrl(urlStr: string): string | null {
  if (!urlStr) return null;
  const trimmed = urlStr.trim();
  try {
    const url = new URL(trimmed);
    if (url.hostname.includes('youtube.com') || url.hostname.includes('youtu.be')) {
      let videoId = '';
      if (url.hostname.includes('youtu.be')) {
        videoId = url.pathname.slice(1);
      } else if (url.pathname.startsWith('/shorts/')) {
        videoId = url.pathname.split('/shorts/')[1]?.split('/')[0] || '';
      } else {
        videoId = url.searchParams.get('v') || '';
      }

      if (videoId) {
        return `https://www.youtube.com/embed/${videoId}?autoplay=0`;
      }
    }
  } catch {
    // ignorar
  }
  return null;
}
