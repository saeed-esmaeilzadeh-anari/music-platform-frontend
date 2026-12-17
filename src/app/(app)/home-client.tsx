'use client';

import Link from 'next/link';
import { useAuthStore } from '@/stores/auth.store';
import { usePlayerStore } from '@/stores/player.store';
import { ArrowUpRight, Play } from 'lucide-react';
import { useTracks } from '@/hooks/use-tracks';
import { useAlbums } from '@/hooks/use-albums';
import { useArtists } from '@/hooks/use-artists';
import { useMyPlaylists } from '@/hooks/use-playlists';
import { RecommendationSections } from '@/components/home/recommendation-sections';
import { SectionHeader } from '@/components/shared/section-header';
import { TrackCard } from '@/components/track/track-card';
import { AlbumCard } from '@/components/album/album-card';
import { ArtistCard } from '@/components/artist/artist-card';
import { PlaylistCard } from '@/components/playlist/playlist-card';
import { CoverImage } from '@/components/shared/cover-image';
import { CardSkeleton, ArtistCardSkeleton } from '@/components/shared/skeleton';
import { ROUTES } from '@/lib/constants';
import { useLocale } from '@/providers/locale-provider';
import type { MessageKey } from '@/lib/i18n/messages';

function Greeting() {
  const { t } = useLocale();
  const { user } = useAuthStore();
  const hour = new Date().getHours();
  const greetingKey: MessageKey =
    hour < 12 ? 'home.goodMorning' : hour < 18 ? 'home.goodAfternoon' : 'home.goodEvening';
  const initial = user?.username?.[0]?.toUpperCase() ?? '?';

  return (
    <div className="mb-2 flex items-center gap-4">
      <span
        aria-hidden
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-secondary text-lg font-bold text-primary ring-1 ring-border"
      >
        {initial}
      </span>
      <div className="min-w-0">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight truncate">
          {t(greetingKey)}{user?.username ? `, ${user.username}` : ''}
        </h1>
      </div>
    </div>
  );
}

/**
 * Quick picks — compact shortcut tiles built ONLY from real API data
 * (albums + playlists the user actually has). Navigation only; playback
 * starts on the destination page, so no fake play state is shown here.
 */
function QuickPicks() {
  const { data: albums } = useAlbums({ limit: 4 });
  const { data: playlists } = useMyPlaylists({ limit: 4 });

  const tiles = [
    ...(albums?.items ?? []).slice(0, 4).map((a) => ({
      id: `album-${a.id}`,
      href: ROUTES.ALBUM(a.id),
      title: a.title,
      coverUrl: a.coverUrl,
      type: 'album' as const,
    })),
    ...(playlists?.items ?? []).slice(0, 4).map((p) => ({
      id: `playlist-${p.id}`,
      href: ROUTES.PLAYLIST(p.id),
      title: p.title,
      coverUrl: p.coverUrl,
      type: 'playlist' as const,
    })),
  ].slice(0, 8);

  if (tiles.length === 0) return null;

  return (
    <section aria-label="Quick picks" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-2.5">
      {tiles.map((tile) => (
        <Link
          key={tile.id}
          href={tile.href}
          className="group flex items-center gap-3 h-[64px] rounded-lg card-surface overflow-hidden transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="h-16 w-16 shrink-0 overflow-hidden bg-secondary" aria-hidden>
            <CoverImage src={tile.coverUrl} alt="" type={tile.type} size="xl" />
          </span>
          <span className="min-w-0 flex-1 pe-3">
            <span className="block truncate text-sm font-semibold text-foreground">
              {tile.title}
            </span>
          </span>
        </Link>
      ))}
    </section>
  );
}

function CardGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {children}
    </div>
  );
}

export function HomeClient() {
  const { t } = useLocale();
  const { play } = usePlayerStore();
  const { data: tracks,   isLoading: tracksLoading  } = useTracks({ limit: 6, status: 'PUBLISHED' });
  const { data: albums,   isLoading: albumsLoading  } = useAlbums({ limit: 6 });
  const { data: artists,  isLoading: artistsLoading } = useArtists({ limit: 6 });
  const { data: playlists, isLoading: playlistsLoading } = useMyPlaylists({ limit: 6 });

  return (
    <div className="mx-auto flex w-full max-w-[1680px] flex-col gap-10 px-4 py-8 sm:px-6 lg:gap-12 lg:px-10 lg:py-11">
      <Greeting />

      {tracksLoading ? (
        <div aria-hidden className="h-[300px] animate-pulse rounded-[28px] border border-border/60 bg-secondary/60 sm:h-[340px]" />
      ) : tracks?.items?.[0] ? (
        <section className="relative isolate overflow-hidden rounded-[28px] border border-white/10 bg-[#10161a] shadow-2xl shadow-black/20">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_24%,rgba(30,215,96,0.22),transparent_38%),linear-gradient(115deg,#0d1216_0%,#11191c_58%,#17251e_100%)]" />
          <div className="relative grid min-h-[300px] items-center gap-8 px-6 py-8 sm:min-h-[340px] sm:px-9 lg:grid-cols-[minmax(0,1.1fr)_minmax(220px,0.8fr)] lg:px-12">
            <div className="relative z-10 max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-primary" />
                {t('home.featuredEyebrow')}
              </span>
              <h2 className="mt-5 max-w-xl text-3xl font-black leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-5xl">{tracks.items[0].title}</h2>
              <p className="mt-3 text-base font-semibold text-white/85 sm:text-lg">{tracks.items[0].artist.stageName}</p>
              <p className="mt-3 max-w-lg text-sm leading-7 text-white/60">{t('home.featuredDescription')}</p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button type="button" onClick={() => play(tracks.items[0], tracks.items)} className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-transform hover:scale-[1.03] active:scale-[0.98]">
                  <Play className="h-4 w-4 fill-current" aria-hidden />
                  {t('common.play')}
                </button>
                <Link href={ROUTES.BROWSE} className="inline-flex h-11 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 text-sm font-semibold text-white/85 transition-colors hover:border-white/30 hover:bg-white/10">
                  {t('home.discoverMore')}
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </div>
            <div className="relative mx-auto hidden aspect-square w-full max-w-[260px] lg:block">
              <div aria-hidden className="absolute -inset-8 rounded-full bg-primary/15 blur-3xl" />
              <div className="relative h-full w-full rotate-[3deg] overflow-hidden rounded-2xl border border-white/15 bg-white/5 shadow-[0_32px_80px_rgba(0,0,0,0.5)]">
                <CoverImage src={tracks.items[0].coverUrl} alt={tracks.items[0].title} type="track" size="xl" className="h-full w-full" />
              </div>
              <div className="absolute -bottom-4 -left-7 rounded-xl border border-white/10 bg-[#11191c]/90 px-4 py-3 shadow-xl backdrop-blur">
                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-white/45">{t('common.nowPlaying')}</p>
                <p className="mt-1 max-w-[180px] truncate text-xs font-semibold text-white">{tracks.items[0].artist.stageName}</p>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Personalized sections from GET /recommendations (cold-start safe) */}
      <RecommendationSections limit={8} />

      {/* Quick picks — real catalog shortcuts */}
      <QuickPicks />

      {/* Trending Tracks */}
      <section aria-label="Trending tracks">
        <SectionHeader title="Trending" seeAllHref={ROUTES.SEARCH + '?type=TRACK'} seeAllLabel={t('common.seeAll')} />
        <CardGrid>
          {tracksLoading
            ? Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
            : tracks?.items.map((track) => (
                <TrackCard key={track.id} track={track} queue={tracks.items} />
              ))}
        </CardGrid>
      </section>

      {/* New Albums */}
      <section aria-label="New albums">
        <SectionHeader title="New Releases" seeAllHref={ROUTES.SEARCH + '?type=ALBUM'} seeAllLabel={t('common.seeAll')} />
        <CardGrid>
          {albumsLoading
            ? Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
            : albums?.items.map((album) => <AlbumCard key={album.id} album={album} />)}
        </CardGrid>
      </section>

      {/* Popular Artists */}
      <section aria-label="Popular artists">
        <SectionHeader title="Popular Artists" seeAllHref={ROUTES.SEARCH + '?type=ARTIST'} seeAllLabel={t('common.seeAll')} />
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-4">
          {artistsLoading
            ? Array.from({ length: 6 }).map((_, i) => <ArtistCardSkeleton key={i} />)
            : artists?.items.map((artist) => <ArtistCard key={artist.id} artist={artist} />)}
        </div>
      </section>

      {/* My Playlists */}
      {(playlists?.items?.length ?? 0) > 0 && (
        <section aria-label="Your playlists">
          <SectionHeader title="Your Playlists" seeAllHref={ROUTES.LIBRARY} seeAllLabel={t('common.seeAll')} />
          <CardGrid>
            {playlistsLoading
              ? Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
              : playlists?.items.map((pl) => <PlaylistCard key={pl.id} playlist={pl} />)}
          </CardGrid>
        </section>
      )}
    </div>
  );
}
