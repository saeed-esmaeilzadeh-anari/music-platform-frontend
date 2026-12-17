'use client';

import Link from 'next/link';
import { ArrowUpRight, Compass, Music2, Play, Search, Sparkles } from 'lucide-react';
import { useGenres } from '@/hooks/use-catalog';
import { useTracks } from '@/hooks/use-tracks';
import { useAlbums } from '@/hooks/use-albums';
import { useArtists } from '@/hooks/use-artists';
import { usePlayerStore } from '@/stores/player.store';
import { useLocale } from '@/providers/locale-provider';
import { ROUTES } from '@/lib/constants';
import { CoverImage } from '@/components/shared/cover-image';
import { SectionHeader } from '@/components/shared/section-header';
import { TrackRow } from '@/components/track/track-card';
import { AlbumCard } from '@/components/album/album-card';
import { ArtistCard } from '@/components/artist/artist-card';
import { CardSkeleton, ArtistCardSkeleton, TrackRowSkeleton } from '@/components/shared/skeleton';
import { EmptyState } from '@/components/shared/empty-state';

const GENRE_TONES = [
  'from-emerald-300/25 via-emerald-500/10 to-[#101a16]',
  'from-violet-300/25 via-violet-500/10 to-[#17131e]',
  'from-sky-300/25 via-sky-500/10 to-[#111a22]',
  'from-rose-300/25 via-rose-500/10 to-[#211318]',
  'from-amber-300/25 via-amber-500/10 to-[#211b11]',
  'from-cyan-300/25 via-cyan-500/10 to-[#101c20]',
  'from-fuchsia-300/25 via-fuchsia-500/10 to-[#211321]',
  'from-lime-300/25 via-lime-500/10 to-[#172013]',
] as const;

export function BrowseClient() {
  const { t } = useLocale();
  const { play } = usePlayerStore();
  const { data: genres, isLoading: genresLoading } = useGenres();
  const { data: tracks, isLoading: tracksLoading } = useTracks({ limit: 8, status: 'PUBLISHED' });
  const { data: albums, isLoading: albumsLoading } = useAlbums({ limit: 6 });
  const { data: artists, isLoading: artistsLoading } = useArtists({ limit: 6 });
  const featuredTrack = tracks?.items?.[0];

  return (
    <div className="mx-auto flex w-full max-w-[1680px] flex-col gap-10 px-4 py-7 sm:px-6 lg:gap-12 lg:px-10 lg:py-10">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="mb-3 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-primary">
            <Compass className="h-3.5 w-3.5" aria-hidden />
            {t('discover.eyebrow')}
          </p>
          <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">{t('discover.title')}</h1>
          <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">{t('discover.subtitle')}</p>
        </div>
        <Link href={ROUTES.SEARCH} className="inline-flex h-11 w-fit items-center gap-2 rounded-full border border-border bg-card/70 px-5 text-sm font-semibold transition-colors hover:border-primary/40 hover:bg-secondary">
          <Search className="h-4 w-4" aria-hidden />
          {t('discover.searchCatalog')}
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </Link>
      </header>

      {featuredTrack && (
        <section className="relative isolate overflow-hidden rounded-[28px] border border-white/10 bg-[#10161a] shadow-2xl shadow-black/20">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_18%,rgba(30,215,96,0.2),transparent_40%),linear-gradient(115deg,#0d1216_0%,#11191c_58%,#17251e_100%)]" />
          <div className="relative grid min-h-[260px] items-center gap-7 px-6 py-7 sm:px-9 md:grid-cols-[minmax(0,1fr)_180px] lg:min-h-[300px] lg:px-11">
            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                {t('discover.featuredTrack')}
              </span>
              <h2 className="mt-4 max-w-xl text-2xl font-black leading-tight text-white sm:text-3xl lg:text-4xl">{featuredTrack.title}</h2>
              <p className="mt-2 text-sm font-semibold text-white/75">{featuredTrack.artist.stageName}</p>
              <div className="mt-6">
                <button type="button" onClick={() => play(featuredTrack, tracks?.items ?? [])} className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-transform hover:scale-[1.03] active:scale-[0.98]">
                  <Play className="h-4 w-4 fill-current" aria-hidden />
                  {t('common.play')}
                </button>
              </div>
            </div>
            <div className="relative mx-auto hidden aspect-square w-40 md:block lg:w-48">
              <div aria-hidden className="absolute -inset-6 rounded-full bg-primary/15 blur-3xl" />
              <div className="relative h-full w-full rotate-3 overflow-hidden rounded-2xl border border-white/15 shadow-2xl">
                <CoverImage src={featuredTrack.coverUrl} alt={featuredTrack.title} type="track" size="xl" className="h-full w-full" />
              </div>
            </div>
          </div>
        </section>
      )}

      <section>
        <SectionHeader title={t('discover.genres')} />
        {genresLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 10 }).map((_, index) => <div key={index} className="h-28 animate-pulse rounded-2xl bg-secondary" />)}
          </div>
        ) : genres?.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {genres.map((genre, index) => (
              <Link
                key={genre.id}
                href={ROUTES.SEARCH + '?q=' + encodeURIComponent(genre.slug) + '&type=TRACK'}
                className={'group relative flex min-h-28 items-end justify-between overflow-hidden rounded-2xl border border-white/5 bg-gradient-to-br p-4 transition duration-300 hover:-translate-y-1 hover:border-white/15 hover:shadow-xl hover:shadow-black/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ' + GENRE_TONES[index % GENRE_TONES.length]}
              >
                <span className="absolute -right-4 -top-5 h-24 w-24 rounded-full border border-white/10 bg-white/5 transition-transform duration-500 group-hover:scale-125" aria-hidden />
                <span className="relative z-10 max-w-[78%] text-sm font-bold leading-6 text-white sm:text-base">{genre.name}</span>
                <ArrowUpRight className="relative z-10 h-4 w-4 shrink-0 text-white/65 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" aria-hidden />
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState icon={Compass} title={t('discover.noGenres')} />
        )}
      </section>

      <section>
        <SectionHeader title={t('discover.tracks')} seeAllHref={ROUTES.SEARCH + '?type=TRACK'} seeAllLabel={t('common.seeAll')} />
        <div className="space-y-1">
          {tracksLoading
            ? Array.from({ length: 5 }).map((_, index) => <TrackRowSkeleton key={index} />)
            : tracks?.items?.length
              ? tracks.items.map((track, index) => <TrackRow key={track.id} track={track} index={index} queue={tracks.items} />)
              : <EmptyState icon={Music2} title={t('discover.noTracks')} />}
        </div>
      </section>

      <section>
        <SectionHeader title={t('discover.albums')} seeAllHref={ROUTES.SEARCH + '?type=ALBUM'} seeAllLabel={t('common.seeAll')} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {albumsLoading
            ? Array.from({ length: 6 }).map((_, index) => <CardSkeleton key={index} />)
            : albums?.items?.map(album => <AlbumCard key={album.id} album={album} />)}
        </div>
      </section>

      <section>
        <SectionHeader title={t('discover.artists')} seeAllHref={ROUTES.SEARCH + '?type=ARTIST'} seeAllLabel={t('common.seeAll')} />
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8">
          {artistsLoading
            ? Array.from({ length: 6 }).map((_, index) => <ArtistCardSkeleton key={index} />)
            : artists?.items?.map(artist => <ArtistCard key={artist.id} artist={artist} />)}
        </div>
      </section>
    </div>
  );
}
