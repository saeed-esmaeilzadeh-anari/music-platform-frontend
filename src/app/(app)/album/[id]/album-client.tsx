'use client';

import Link from 'next/link';
import { Play, Music2, Disc3 } from 'lucide-react';
import { useAlbum } from '@/hooks/use-albums';
import { useTracks } from '@/hooks/use-tracks';
import { usePlayerStore } from '@/stores/player.store';
import { TrackRow, TrackTableHeader } from '@/components/track/track-card';
import { CoverImage } from '@/components/shared/cover-image';
import { LikeButton } from '@/components/shared/like-button';
import { DetailHeroSkeleton, TrackRowSkeleton } from '@/components/shared/skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import { ROUTES } from '@/lib/constants';
import { formatDate, formatDuration } from '@/lib/utils/index';

export function AlbumClient({ id }: { id: string }) {
  const { data: album, isLoading: albumLoading } = useAlbum(id);
  const { data: tracks, isLoading: tracksLoading } = useTracks({ albumId: id, limit: 50, status: 'PUBLISHED' });
  const { play } = usePlayerStore();

  const handlePlayAll = () => {
    if (tracks?.items.length) play(tracks.items[0], tracks.items);
  };

  const totalDuration = tracks?.items.reduce((sum, t) => sum + t.durationSec, 0) ?? 0;

  if (albumLoading) return <DetailHeroSkeleton />;
  if (!album) return <EmptyState icon={Disc3} title="Album not found" />;

  return (
    <div className="pb-12">
      {/* Hero — large artwork + giant title over an accent wash */}
      <div className="hero-wash px-5 py-8 sm:px-7 lg:px-10 lg:py-12">
        <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6 max-w-[1100px]">
          <div className="h-44 w-44 sm:h-52 sm:w-52 lg:h-56 lg:w-56 shrink-0 rounded-lg shadow-2xl shadow-black/50 overflow-hidden ring-1 ring-white/10">
            <CoverImage src={album.coverUrl} alt={album.title} type="album" size="xl" />
          </div>
          <div className="min-w-0 pb-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-2">{album.type}</p>
            <h1 className="text-3xl sm:text-4xl lg:text-6xl font-black tracking-tight mb-3 leading-[1.05] break-words">
              {album.title}
            </h1>
            <div className="flex items-center flex-wrap gap-1.5 text-sm text-muted-foreground">
              <Link href={ROUTES.ARTIST(album.artistId)} className="font-semibold text-foreground hover:text-primary hover:underline transition-colors">
                Artist
              </Link>
              {album.releaseDate && (
                <><span aria-hidden>·</span><span>{formatDate(album.releaseDate, { year: 'numeric' })}</span></>
              )}
              {tracks?.items.length ? (
                <><span aria-hidden>·</span><span>{tracks.items.length} tracks</span></>
              ) : null}
              {totalDuration > 0 && (
                <><span aria-hidden>·</span><span>{formatDuration(totalDuration)}</span></>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Actions — green pill play + circular like */}
      <div className="flex items-center gap-4 px-6 lg:px-10 py-5">
        <button
          type="button"
          onClick={handlePlayAll}
          disabled={!tracks?.items.length}
          className="flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-primary-foreground hover:scale-105 active:scale-95 transition-transform disabled:opacity-40 disabled:hover:scale-100 shadow-lg shadow-black/30"
          aria-label="Play album"
        >
          <Play className="h-5 w-5 fill-current translate-x-px" />
          <span className="hidden sm:block text-sm font-bold">Play</span>
        </button>
        <div className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-secondary/40 hover:bg-secondary transition-colors">
          <LikeButton targetType="ALBUM" targetId={id} size="md" />
        </div>
      </div>

      {/* Track list */}
      <div className="px-3 lg:px-5 mt-2">
        {tracks?.items.length ? <TrackTableHeader showPlays /> : null}

        {tracksLoading
          ? Array.from({ length: 8 }).map((_, i) => <TrackRowSkeleton key={i} />)
          : tracks?.items.length
            ? tracks.items.map((t, i) => (
                <TrackRow key={t.id} track={t} index={i} queue={tracks.items} showArtist={false} />
              ))
            : <EmptyState icon={Music2} title="No tracks yet" className="py-12" />}
      </div>
    </div>
  );
}
