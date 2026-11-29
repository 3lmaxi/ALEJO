import { ExternalLink, Music } from 'lucide-react';
import { getSpotifyEmbedUrl, getYouTubeEmbedUrl } from '../utils/embeds';

interface MusicPlayerProps {
  url: string;
  compact?: boolean;
}

export function MusicPlayer({ url, compact = false }: MusicPlayerProps) {
  if (!url || !url.trim()) return null;

  const spotifyEmbed = getSpotifyEmbedUrl(url);
  const youtubeEmbed = getYouTubeEmbedUrl(url);

  if (spotifyEmbed) {
    return (
      <div className="overflow-hidden rounded-2xl border border-[#E6DDD5] bg-[#121212] p-1.5 shadow-sm">
        <iframe
          src={spotifyEmbed}
          width="100%"
          height={compact ? '80' : '152'}
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
          title="Reproductor de Spotify"
          className="rounded-xl border-0"
        />
      </div>
    );
  }

  if (youtubeEmbed) {
    return (
      <div className="overflow-hidden rounded-2xl border border-[#E6DDD5] bg-black p-1 shadow-sm">
        <div className="relative aspect-video w-full overflow-hidden rounded-xl">
          <iframe
            src={youtubeEmbed}
            width="100%"
            height="100%"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title="Reproductor de YouTube"
            className="absolute inset-0 h-full w-full border-0"
          />
        </div>
      </div>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-between gap-3 rounded-2xl border border-[#E6DDD5] bg-white p-4 shadow-2xs transition hover:border-[#C6973F]"
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#590D1C] text-[#E7C873]">
          <Music className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#2E151A]">Vuestra canción de hoy</p>
          <p className="truncate text-xs text-[#7D666A]">{url}</p>
        </div>
      </div>
      <ExternalLink className="h-4 w-4 shrink-0 text-[#590D1C]" />
    </a>
  );
}
