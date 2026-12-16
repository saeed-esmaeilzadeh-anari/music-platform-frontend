'use client';

import Link from 'next/link';
import { useAuthStore } from '@/stores/auth.store';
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
  const { data: tracks,   isLoading: tracksLoading  } = useTracks({ limit: 6, status: 'PUBLISHED' });
  const { data: albums,   isLoading: albumsLoading  } = useAlbums({ limit: 6 });
  const { data: artists,  isLoading: artistsLoading } = useArtists({ limit: 6 });
  const { data: playlists, isLoading: playlistsLoading } = useMyPlaylists({ limit: 6 });

  return (
    <div className="mx-auto flex w-full max-w-[1680px] flex-col gap-10 px-4 py-8 sm:px-6 lg:gap-12 lg:px-10 lg:py-11">
      <Greeting />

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
