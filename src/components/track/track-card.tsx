'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Play, Pause, MoreHorizontal, Heart } from 'lucide-react';
import { cn, formatDuration, formatCount } from '@/lib/utils/index';
import { usePlayTrack } from '@/hooks/use-player';
import { useAddFavorite } from '@/hooks/use-catalog';
import { CoverImage } from '@/components/shared/cover-image';
import { AddToPlaylistModal } from '@/components/shared/add-to-playlist-modal';
import { TrackActionsMenu } from '@/components/shared/track-actions-menu';
import { ROUTES } from '@/lib/constants';
import type { TrackResponse } from '@/types';

// ─── TrackRow ─────────────────────────────────────────────────────────────────

interface TrackRowProps {
  track: TrackResponse;
  index?: number;
  queue?: TrackResponse[];
  showArtist?: boolean;
}

export function TrackRow({ track, index, queue, showArtist = true }: TrackRowProps) {
  const { isCurrent, isActive, handlePlay } = usePlayTrack(track, queue);
  const addFav = useAddFavorite();
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close the actions menu on outside click / Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  return (
    <>
      <div
        onContextMenu={(e) => {
          e.preventDefault();
          setMenuOpen(true);
        }}
        className={cn(
          'group flex items-center gap-3 rounded-md px-3 py-2.5 transition-colors cursor-default',
          'hover:bg-secondary',
          isCurrent && 'bg-primary/5',
        )}
      >
        {/* Index / play */}
        <div className="flex h-8 w-8 shrink-0 items-center justify-center">
          {isCurrent ? (
            <button type="button" onClick={handlePlay}
              aria-label={isActive ? 'Pause' : 'Play'}
              className="text-primary">
              {isActive
                ? <Pause className="h-4 w-4 fill-current" />
                : <Play className="h-4 w-4 fill-current translate-x-px" />}
            </button>
          ) : (
            <>
              {index !== undefined && (
                <span className="text-sm tabular-nums text-muted-foreground group-hover:hidden">
                  {index + 1}
                </span>
              )}
              <button type="button" onClick={handlePlay}
                aria-label={`Play ${track.title}`}
                className={cn(
                  'text-foreground',
                  index !== undefined ? 'hidden group-hover:flex' : 'flex',
                )}>
                <Play className="h-4 w-4 fill-current translate-x-px" />
              </button>
            </>
          )}
        </div>

        {/* Cover (when no index — search results) */}
        {index === undefined && (
          <CoverImage src={track.coverUrl} alt={track.title} type="track" size="sm" className="rounded" />
        )}

        {/* Title + artist */}
        <div className="flex-1 min-w-0">
          <p className={cn('truncate text-sm font-medium leading-tight', isCurrent && 'text-primary')}>
            {track.title}
          </p>
          {showArtist && (
            <p className="truncate text-xs text-muted-foreground mt-0.5">
              <Link href={ROUTES.ARTIST(track.artist.id)}
                className="hover:text-foreground hover:underline transition-colors">
                {track.artist.stageName}
              </Link>
            </p>
          )}
        </div>

        {/* Play count */}
        <span className="hidden md:block text-xs text-muted-foreground tabular-nums w-14 text-right shrink-0">
          {formatCount(track.playCount)}
        </span>

        {/* Duration */}
        <span className="text-xs text-muted-foreground tabular-nums w-10 text-right shrink-0">
          {formatDuration(track.durationSec)}
        </span>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button type="button" onClick={() => addFav.mutate(track.id)}
            aria-label="Like" className="p-1 text-muted-foreground hover:text-primary transition-colors">
            <Heart className="h-3.5 w-3.5" />
          </button>
          <div className="relative" ref={menuRef}>
            <button type="button" onClick={() => setMenuOpen((v) => !v)}
              aria-label="More options"
              className="p-1 text-muted-foreground hover:text-foreground transition-colors">
              <MoreHorizontal className="h-3.5 w-3.5" />
            </button>
            {menuOpen && (
              <TrackActionsMenu
                track={track}
                onClose={() => setMenuOpen(false)}
                onAddToPlaylist={() => setShowPlaylistModal(true)}
              />
            )}
          </div>
        </div>
      </div>

      {showPlaylistModal && (
        <AddToPlaylistModal trackId={track.id} onClose={() => setShowPlaylistModal(false)} />
      )}
    </>
  );
}

// ─── TrackCard ────────────────────────────────────────────────────────────────

interface TrackCardProps {
  track: TrackResponse;
  queue?: TrackResponse[];
}

export function TrackCard({ track, queue }: TrackCardProps) {
  const { isCurrent, isActive, handlePlay } = usePlayTrack(track, queue);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);

  return (
    <div
      className="group/card relative rounded-xl border border-border/70 bg-card/45 p-3 transition-colors hover:border-primary/30 hover:bg-card"
      onContextMenu={(e) => {
        e.preventDefault();
        setMenuOpen(true);
      }}
    >
      <div className="flex flex-col gap-3">
        <div className="relative aspect-square overflow-hidden rounded-md bg-secondary">
          <Link href={ROUTES.TRACK(track.id)} aria-label={`View ${track.title}`} className="block size-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
            <CoverImage src={track.coverUrl} alt={track.title} type="track" size="xl" />
          </Link>
          <button
            type="button"
            onClick={handlePlay}
            aria-label={isActive ? 'Pause' : `Play ${track.title}`}
            aria-pressed={isActive}
            className={cn(
              'absolute bottom-2 right-2 flex h-10 w-10 items-center justify-center rounded-full',
              'bg-primary text-primary-foreground shadow-lg',
              'opacity-100 transition-all duration-200 md:translate-y-2 md:opacity-0',
              'group-hover/card:translate-y-0 group-hover/card:opacity-100 group-focus-within/card:translate-y-0 group-focus-within/card:opacity-100',
              isCurrent && 'translate-y-0 opacity-100',
            )}
          >
            {isActive
              ? <Pause className="h-4 w-4 fill-current" />
              : <Play className="h-4 w-4 fill-current translate-x-px" />}
          </button>
        </div>
        <Link href={ROUTES.TRACK(track.id)} className="flex flex-col gap-1 px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <p className={cn('truncate text-sm font-medium', isCurrent && 'text-primary')}>
            {track.title}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {track.artist.stageName}
          </p>
        </Link>
      </div>

      {/* Context actions trigger */}
      <div className="absolute top-2 left-2 z-10 opacity-0 transition-opacity group-hover/card:opacity-100">
        <button
          type="button"
          onClick={() => setMenuOpen(v => !v)}
          aria-label="More options"
          className="flex h-7 w-7 items-center justify-center rounded-full bg-background/80 text-foreground backdrop-blur-sm hover:bg-background transition-colors"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
        {menuOpen && (
          <TrackActionsMenu
            track={track}
            onClose={() => setMenuOpen(false)}
            onAddToPlaylist={() => setShowPlaylistModal(true)}
          />
        )}
      </div>

      {showPlaylistModal && (
        <AddToPlaylistModal trackId={track.id} onClose={() => setShowPlaylistModal(false)} />
      )}
    </div>
  );
}
