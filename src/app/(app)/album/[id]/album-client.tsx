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
import { useLocale } from '@/providers/locale-provider';

export function AlbumClient({ id }: { id: string }) {
  const { t } = useLocale();
  const { data: album, isLoading: albumLoading } = useAlbum(id);
  const { data: tracks, isLoading: tracksLoading } = useTracks({ albumId: id, limit: 50, status: 'PUBLISHED' });
  const { play } = usePlayerStore();

  const handlePlayAll = () => {
    if (tracks?.items.length) play(tracks.items[0], tracks.items);
  };

  const totalDuration = tracks?.items.reduce((sum, t) => sum + t.durationSec, 0) ?? 0;

  if (albumLoading) return <DetailHeroSkeleton />;
  if (!album) return <EmptyState icon={Disc3} title={t('albumPage.notFound')} />;

  return (
    <div className="pb-12">
      {/* Artwork-led album hero with a soft cover-derived atmosphere */}
      <section className="relative isolate overflow-hidden bg-[#101418] px-5 py-9 sm:px-7 lg:px-10 lg:py-14">
        {album.coverUrl && (
          <div aria-hidden className="absolute inset-0 overflow-hidden opacity-35">
            <img src={album.coverUrl} alt="" className="h-full w-full scale-110 object-cover blur-3xl" />
          </div>
        )}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/85 to-background/60" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-background/45 to-transparent" />
        <div className="relative mx-auto flex max-w-[1200px] flex-col items-start gap-7 sm:flex-row sm:items-end sm:gap-8">
          <div className="h-48 w-48 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-secondary shadow-[0_28px_70px_rgba(0,0,0,0.55)] sm:h-56 sm:w-56 lg:h-64 lg:w-64">
            <CoverImage src={album.coverUrl} alt={album.title} type="album" size="xl" className="h-full w-full" />
          </div>
          <div className="min-w-0 pb-1">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.24em] text-primary">{t('albumPage.eyebrow')} · {album.type}</p>
            <h1 className="max-w-3xl break-words text-3xl font-black leading-[1.04] tracking-tight sm:text-4xl lg:text-6xl">{album.title}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
              <Link href={ROUTES.ARTIST(album.artistId)} className="font-semibold text-foreground transition-colors hover:text-primary hover:underline">{t('albumPage.artist')}</Link>
              {album.releaseDate && <><span aria-hidden>·</span><span>{formatDate(album.releaseDate, { year: 'numeric' })}</span></>}
              {tracks?.items.length ? <><span aria-hidden>·</span><span>{tracks.items.length} {t('albumPage.tracks')}</span></> : null}
              {totalDuration > 0 && <><span aria-hidden>·</span><span>{formatDuration(totalDuration)}</span></>}
            </div>
          </div>
        </div>
      </section>

      {/* Actions — green pill play + circular like */}
      <div className="flex items-center gap-4 px-6 lg:px-10 py-5">
        <button
          type="button"
          onClick={handlePlayAll}
          disabled={!tracks?.items.length}
          className="flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-primary-foreground hover:scale-105 active:scale-95 transition-transform disabled:opacity-40 disabled:hover:scale-100 shadow-lg shadow-black/30"
          aria-label={t('albumPage.playAlbum')}
        >
          <Play className="h-5 w-5 fill-current translate-x-px" />
          <span className="hidden sm:block text-sm font-bold">{t("common.play")}</span>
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
            : <EmptyState icon={Music2} title={t("albumPage.noTracks")} className="py-12" />}
      </div>
    </div>
  );
}
