'use client';

import { useAuthStore } from '@/stores/auth.store';
import { useTracks } from '@/hooks/use-tracks';
import { useAlbums } from '@/hooks/use-albums';
import { useArtists } from '@/hooks/use-artists';
import { useMyPlaylists } from '@/hooks/use-playlists';
import { usePlayTrack } from '@/hooks/use-player';
import { RecommendationSections } from '@/components/home/recommendation-sections';
import { SectionHeader } from '@/components/shared/section-header';
import { TrackCard } from '@/components/track/track-card';
import { AlbumCard } from '@/components/album/album-card';
import { ArtistCard } from '@/components/artist/artist-card';
import { PlaylistCard } from '@/components/playlist/playlist-card';
import { CardSkeleton, ArtistCardSkeleton } from '@/components/shared/skeleton';
import { CoverImage } from '@/components/shared/cover-image';
import { ROUTES } from '@/lib/constants';
import { useLocale } from '@/providers/locale-provider';
import { Play, Pause, ArrowUpRight, Disc3, Headphones } from 'lucide-react';
import Link from 'next/link';
import type { TrackResponse } from '@/types';

function Greeting() {
  const { user } = useAuthStore();
  const { t } = useLocale();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? t('home.morning') : hour < 18 ? t('home.afternoon') : t('home.evening');

  return (
    <div className="flex flex-col gap-2">
      <p className="font-mono text-sm tracking-[0.08em] text-primary">
        {greeting}{user?.username ? `, ${user.username}` : ''}
      </p>
      <h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
        {t('home.title')}
      </h1>
      <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
        {t('home.subtitle')}
      </p>
    </div>
  );
}

function CardGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">{children}</div>;
}

function FeaturedTrack({ track, queue }: { track: TrackResponse; queue: TrackResponse[] }) {
  const { isActive, handlePlay } = usePlayTrack(track, queue);
  const { t } = useLocale();

  return (
    <section aria-label={t('home.featuredLabel')} className="relative isolate overflow-hidden rounded-2xl border border-border bg-card">
      <div className="grid min-h-[230px] md:min-h-[285px] md:grid-cols-[1.1fr_0.9fr]">
        <div className="relative z-10 flex flex-col items-start justify-center gap-5 p-6 sm:p-8 md:p-10">
          <div className="flex items-center gap-2 text-sm font-medium uppercase tracking-[0.12em] text-muted-foreground">
            <Disc3 className="size-4 text-primary" aria-hidden="true" />
            <span>{t('home.featuredEyebrow')}</span>
          </div>
          <div className="flex flex-col gap-2">
            <h2 className="max-w-lg text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{t('home.featuredTitle')}</h2>
            <p className="text-sm text-muted-foreground">{track.title} <span aria-hidden="true">·</span> {track.artist.stageName}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={handlePlay} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]" aria-label={isActive ? t('home.pauseTrack') : t('home.playTrack')} aria-pressed={isActive}>
              {isActive ? <Pause className="size-4 fill-current" aria-hidden="true" /> : <Play className="size-4 fill-current" aria-hidden="true" />}
              {isActive ? t('home.pauseTrack') : t('home.playTrack')}
            </button>
            <Link href={ROUTES.TRACK(track.id)} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {t('home.trackDetails')} <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="relative hidden min-h-[285px] overflow-hidden md:block">
          <div className="absolute inset-0 p-8 pl-0">
            <div className="h-full overflow-hidden rounded-xl border border-border/70 bg-secondary shadow-2xl shadow-background/30">
              <CoverImage src={track.coverUrl} alt={`Cover art for ${track.title}`} type="track" size="xl" className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]" />
            </div>
          </div>
          <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-card to-transparent" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}

function WelcomeArtwork() {
  const { t } = useLocale();

  return (
    <div className="flex min-h-[180px] items-center justify-between gap-6 rounded-2xl border border-border bg-secondary/60 p-6 sm:p-8">
      <div className="flex max-w-xl flex-col gap-3">
        <div className="flex items-center gap-2 text-sm font-medium uppercase tracking-[0.12em] text-primary"><Headphones className="size-4" aria-hidden="true" /> {t('home.welcomeEyebrow')}</div>
        <h2 className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl">{t('home.welcomeTitle')}</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">{t('home.welcomeDescription')}</p>
        <Link href={ROUTES.SEARCH} className="mt-1 inline-flex min-h-10 w-fit items-center gap-2 rounded-full bg-foreground px-4 text-sm font-medium text-background transition-opacity hover:opacity-80">{t('home.exploreMusic')} <ArrowUpRight className="size-4" aria-hidden="true" /></Link>
      </div>
      <div className="hidden size-28 shrink-0 items-center justify-center rounded-full border border-border text-primary sm:flex" aria-hidden="true"><Disc3 className="size-12" strokeWidth={1.2} /></div>
    </div>
  );
}

export function HomeClient() {
  const { t } = useLocale();
  const { data: tracks, isLoading: tracksLoading } = useTracks({ limit: 6, status: 'PUBLISHED' });
  const { data: albums, isLoading: albumsLoading } = useAlbums({ limit: 6 });
  const { data: artists, isLoading: artistsLoading } = useArtists({ limit: 6 });
  const { data: playlists, isLoading: playlistsLoading } = useMyPlaylists({ limit: 6 });
  const trackItems = tracks?.items ?? [];

  return (
    <div className="mx-auto flex w-full max-w-[1680px] flex-col gap-10 px-4 py-7 sm:px-6 lg:gap-12 lg:px-10 lg:py-10">
      <Greeting />

      {tracksLoading ? (
        <div className="grid min-h-[230px] grid-cols-1 gap-6 rounded-2xl border border-border bg-card p-6 md:grid-cols-2 md:p-10">
          <div className="flex flex-col justify-center gap-4"><div className="skeleton h-3 w-28 rounded-full" /><div className="skeleton h-10 w-3/4 rounded-lg" /><div className="skeleton h-4 w-1/2 rounded-full" /><div className="skeleton h-10 w-36 rounded-full" /></div>
          <div className="skeleton hidden min-h-48 rounded-xl md:block" />
        </div>
      ) : trackItems[0] ? (
        <FeaturedTrack track={trackItems[0]} queue={trackItems} />
      ) : (
        <WelcomeArtwork />
      )}

      <RecommendationSections limit={8} />

      <section aria-label={t('recommendations.trending')}>
        <SectionHeader title={t('recommendations.trending')} seeAllHref={ROUTES.SEARCH + '?type=TRACK'} />
        <CardGrid>
          {tracksLoading ? Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />) : trackItems.map(track => <TrackCard key={track.id} track={track} queue={trackItems} />)}
        </CardGrid>
      </section>

      <section aria-label={t('recommendations.newReleases')}>
        <SectionHeader title={t('recommendations.newReleases')} seeAllHref={ROUTES.SEARCH + '?type=ALBUM'} />
        <CardGrid>
          {albumsLoading ? Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />) : albums?.items.map(album => <AlbumCard key={album.id} album={album} />)}
        </CardGrid>
      </section>

      <section aria-label={t('recommendations.artistsForYou')}>
        <SectionHeader title={t('recommendations.artistsForYou')} seeAllHref={ROUTES.SEARCH + '?type=ARTIST'} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8">
          {artistsLoading ? Array.from({ length: 6 }).map((_, i) => <ArtistCardSkeleton key={i} />) : artists?.items.map(artist => <ArtistCard key={artist.id} artist={artist} />)}
        </div>
      </section>

      {(playlistsLoading || (playlists?.items?.length ?? 0) > 0) && (
        <section aria-label={t('navigation.playlists')}>
          <SectionHeader title={t('navigation.playlists')} seeAllHref={ROUTES.LIBRARY} />
          <CardGrid>
            {playlistsLoading ? Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />) : playlists?.items.map(playlist => <PlaylistCard key={playlist.id} playlist={playlist} />)}
          </CardGrid>
        </section>
      )}
    </div>
  );
}
