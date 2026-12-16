'use client';

import { Play, BadgeCheck, Music2 } from 'lucide-react';
import { useArtist } from '@/hooks/use-artists';
import { useTracks } from '@/hooks/use-tracks';
import { useArtistAlbums } from '@/hooks/use-albums';
import { usePlayerStore } from '@/stores/player.store';
import { useAuthStore } from '@/stores/auth.store';
import { FollowArtistButton } from '@/components/artist/follow-artist-button';
import { TrackRow } from '@/components/track/track-card';
import { AlbumCard } from '@/components/album/album-card';
import { SectionHeader } from '@/components/shared/section-header';
import { DetailHeroSkeleton, CardSkeleton, TrackRowSkeleton } from '@/components/shared/skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import { formatCount } from '@/lib/utils/index';

export function ArtistClient({ id }: { id: string }) {
  const { data: artist, isLoading: artistLoading } = useArtist(id);
  const { data: tracks,  isLoading: tracksLoading  } = useTracks({ artistId: id, limit: 10, status: 'PUBLISHED' });
  const { data: albums,  isLoading: albumsLoading  } = useArtistAlbums(id, { limit: 12 });
  const { play } = usePlayerStore();
  const { user } = useAuthStore();
  const isSelf = !!user && artist?.userId === user.id;

  const handlePlayAll = () => {
    if (tracks?.items.length) play(tracks.items[0], tracks.items);
  };

  if (artistLoading) return <DetailHeroSkeleton />;
  if (!artist) return <EmptyState icon={Music2} title="Artist not found" />;

  return (
    <div className="pb-12">
      {/* Hero — banner image (when available) fading into the canvas */}
      <div className="relative h-72 overflow-hidden bg-gradient-to-b from-primary/20 via-secondary/60 to-background md:h-96">
        {artist.bannerUrl && (
          <>
            <img
              src={artist.bannerUrl}
              alt=""
              aria-hidden
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/55 to-background/10" />
          </>
        )}
        {!artist.bannerUrl && (
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" aria-hidden />
        )}
        <div className="absolute bottom-0 left-0 p-6 lg:p-8 flex items-end gap-6">
          {/* Avatar */}
          <div className="h-28 w-28 md:h-40 md:w-40 rounded-full border-4 border-background bg-secondary flex items-center justify-center shrink-0 overflow-hidden shadow-2xl">
            {artist.bannerUrl ? (
              <img src={artist.bannerUrl} alt={artist.stageName} className="h-full w-full object-cover" />
            ) : (
              <span className="text-4xl md:text-5xl font-black text-primary/60" aria-hidden>
                {artist.stageName[0]}
              </span>
            )}
          </div>
          {/* Info */}
          <div className="min-w-0 pb-2">
            <div className="flex items-center gap-2 mb-1">
              {artist.isVerified && (
                <BadgeCheck className="h-5 w-5 text-primary" aria-label="Verified artist" />
              )}
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Artist</span>
            </div>
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-black tracking-tight truncate drop-shadow-lg">
              {artist.stageName}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {formatCount(artist.monthlyListeners)} monthly listeners
            </p>
          </div>
        </div>
      </div>

      {/* Action bar — green pill play + follow */}
      <div className="flex items-center gap-4 px-6 lg:px-8 py-5">
        <button
          type="button"
          onClick={handlePlayAll}
          disabled={!tracks?.items.length}
          className="flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-primary-foreground hover:scale-105 active:scale-95 transition-transform disabled:opacity-40 disabled:hover:scale-100 shadow-lg shadow-black/30"
          aria-label="Play all tracks"
        >
          <Play className="h-5 w-5 fill-current translate-x-px" />
          <span className="hidden sm:block text-sm font-bold">Play</span>
        </button>
        <FollowArtistButton artistId={id} isSelf={isSelf} />
      </div>

      <div className="px-6 lg:px-8 space-y-10 mt-4">
        {/* Popular Tracks */}
        <section aria-label="Popular tracks">
          <SectionHeader title="Popular" />
          {tracksLoading
            ? Array.from({ length: 5 }).map((_, i) => <TrackRowSkeleton key={i} />)
            : tracks?.items.length
              ? tracks.items.map((t, i) => (
                  <TrackRow key={t.id} track={t} index={i} queue={tracks.items} showArtist={false} />
                ))
              : <EmptyState icon={Music2} title="No tracks yet" />}
        </section>

        {/* Discography */}
        <section aria-label="Discography">
          <SectionHeader title="Discography" />
          {albumsLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {Array.from({ length: 5 }).map((_, i) => <CardSkeleton key={i} />)}
            </div>
          ) : albums?.items.length ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {albums.items.map((album) => (
                <AlbumCard key={album.id} album={album} />
              ))}
            </div>
          ) : (
            <EmptyState icon={Music2} title="No albums yet" />
          )}
        </section>

        {/* Bio */}
        {artist.bio && (
          <section aria-label="About">
            <SectionHeader title="About" />
            <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
              {artist.bio}
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
