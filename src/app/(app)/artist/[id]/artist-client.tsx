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
import { useLocale } from '@/providers/locale-provider';

export function ArtistClient({ id }: { id: string }) {
  const { t } = useLocale();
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
  if (!artist) return <EmptyState icon={Music2} title={t('artistPage.notFound')} />;

  return (
    <div className="pb-12">
      {/* Cinematic artist hero — full-bleed artwork and integrated actions */}
      <section className="relative isolate min-h-[390px] overflow-hidden bg-[#101418] sm:min-h-[430px] lg:min-h-[470px]">
        {artist.bannerUrl ? (
          <img src={artist.bannerUrl} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover object-center" />
        ) : (
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_22%,rgba(30,215,96,0.24),transparent_38%),linear-gradient(120deg,#101418,#1b2425)]" />
        )}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-[#080a0c]/95 via-[#080a0c]/65 to-[#080a0c]/15" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-black/5" />
        <div className="relative flex min-h-[390px] flex-col justify-end px-5 pb-8 pt-24 sm:min-h-[430px] sm:px-8 sm:pb-10 lg:min-h-[470px] lg:px-12">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.24em] text-primary">{t('artistPage.eyebrow')}</p>
          <div className="flex max-w-4xl items-center gap-2">
            {artist.isVerified && <BadgeCheck className="h-5 w-5 shrink-0 text-primary sm:h-6 sm:w-6" aria-label={t('artistProfile.verified')} />}
            <h1 className="min-w-0 break-words text-3xl font-black leading-[1.05] tracking-tight text-white drop-shadow-lg sm:text-5xl lg:text-7xl">{artist.stageName}</h1>
          </div>
          <p className="mt-4 text-sm font-medium text-white/70">{formatCount(artist.monthlyListeners)} {t('artistPage.monthlyListeners')}</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button type="button" onClick={handlePlayAll} disabled={!tracks?.items.length} className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-primary-foreground shadow-lg shadow-primary/20 transition-transform hover:scale-[1.03] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100" aria-label={t('artistPage.playAll')}>
              <Play className="h-5 w-5 fill-current" aria-hidden />
              <span className="text-sm font-bold">{t('common.play')}</span>
            </button>
            <FollowArtistButton artistId={id} isSelf={isSelf} />
          </div>
        </div>
      </section>

      <div className="px-6 lg:px-8 space-y-10 mt-4">
        {/* Popular Tracks */}
        <section aria-label={t('artistPage.popular')}>
          <SectionHeader title={t('artistPage.popular')} />
          {tracksLoading
            ? Array.from({ length: 5 }).map((_, i) => <TrackRowSkeleton key={i} />)
            : tracks?.items.length
              ? tracks.items.map((t, i) => (
                  <TrackRow key={t.id} track={t} index={i} queue={tracks.items} showArtist={false} />
                ))
              : <EmptyState icon={Music2} title={t('artistPage.noTracks')} />}
        </section>

        {/* Discography */}
        <section aria-label={t('artistPage.discography')}>
          <SectionHeader title={t('artistPage.discography')} />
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
            <EmptyState icon={Music2} title={t('artistPage.noAlbums')} />
          )}
        </section>

        {/* Bio */}
        {artist.bio && (
          <section aria-label={t('artistPage.about')}>
            <SectionHeader title={t('artistPage.about')} />
            <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
              {artist.bio}
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
