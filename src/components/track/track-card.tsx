'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Play, Pause, MoreHorizontal, Heart, Clock } from 'lucide-react';
import { cn, formatDuration, formatCount } from '@/lib/utils/index';
import { usePlayTrack } from '@/hooks/use-player';
import { useIsFavoriteTrack } from '@/hooks/use-favorites';
import { CoverImage } from '@/components/shared/cover-image';
import { AddToPlaylistModal } from '@/components/shared/add-to-playlist-modal';
import { TrackActionsMenu } from '@/components/shared/track-actions-menu';
import { ROUTES } from '@/lib/constants';
import type { TrackResponse } from '@/types';

// ─── TrackRow ─────────────────────────────────────────────────────────────────

// ─── Equalizer indicator for the playing row ───────────────────────────────

export function RowEqualizer({ className }: { className?: string }) {
  return (
    <span className={cn('flex h-4 items-end gap-[2px]', className)} aria-hidden>
      <span className="equalizer-bar w-[3px] h-full rounded-full bg-primary" />
      <span className="equalizer-bar w-[3px] h-full rounded-full bg-primary" />
      <span className="equalizer-bar w-[3px] h-full rounded-full bg-primary" />
    </span>
  );
}

// ─── Track list column header (album / playlist pages) ────────────────────

interface TrackTableHeaderProps {
  showPlays?: boolean;
  showAdded?: boolean;
  addedLabel?: string;
  className?: string;
}

export function TrackTableHeader({
  showPlays = false,
  showAdded = false,
  addedLabel,
  className,
}: TrackTableHeaderProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 px-3 pb-2 border-b border-border/50 text-[11px] uppercase tracking-widest text-muted-foreground/60 font-medium select-none',
        className,
      )}
    >
      <span className="w-8 text-right" aria-hidden>#</span>
      <span className="w-10 shrink-0" aria-hidden />
      <span className="flex-1">Title</span>
      {showAdded && addedLabel && (
        <span className="hidden lg:block w-24 text-right">{addedLabel}</span>
      )}
      {showPlays && <span className="hidden md:block w-14 text-right">Plays</span>}
      <span className="w-10 text-right">
        <Clock className="h-3 w-3 ml-auto" aria-hidden />
      </span>
      <span className="w-[76px] shrink-0" aria-hidden />
    </div>
  );
}

interface TrackRowProps {
  track: TrackResponse;
  index?: number;
  queue?: TrackResponse[];
  showArtist?: boolean;
}

export function TrackRow({ track, index, queue, showArtist = true }: TrackRowProps) {
  const { isCurrent, isActive, handlePlay } = usePlayTrack(track, queue);
  const { isFavorited, toggle } = useIsFavoriteTrack(track.id);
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
          'group flex items-center gap-3 rounded-lg px-3 py-2 transition-colors cursor-default',
          'hover:bg-track-hover',
          isCurrent && 'bg-primary/[0.07]',
        )}
      >
        {/* Index / play / equalizer */}
        <div className="flex h-8 w-8 shrink-0 items-center justify-center">
          {isCurrent && isActive ? (
            <button type="button" onClick={handlePlay} aria-label="Pause">
              <RowEqualizer />
            </button>
          ) : isCurrent ? (
            <button type="button" onClick={handlePlay}
              aria-label="Play"
              className="text-primary">
              <Play className="h-4 w-4 fill-current translate-x-px" />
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
                  'text-foreground hover:text-primary transition-colors',
                  index !== undefined ? 'hidden group-hover:flex' : 'flex',
                )}>
                <Play className="h-4 w-4 fill-current translate-x-px" />
              </button>
            </>
          )}
        </div>

        {/* Cover thumbnail */}
        <Link href={ROUTES.TRACK(track.id)} className="shrink-0" tabIndex={-1} aria-hidden>
          <CoverImage src={track.coverUrl} alt="" type="track" size="sm" className="h-10 w-10 rounded-md" />
        </Link>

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
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
          <button type="button" onClick={() => toggle()}
            aria-label={isFavorited ? 'Remove from favourites' : 'Add to favourites'}
            aria-pressed={isFavorited}
            className={cn(
              'p-1 transition-colors',
              isFavorited ? 'text-primary' : 'text-muted-foreground hover:text-primary',
            )}>
            <Heart className={cn('h-3.5 w-3.5', isFavorited && 'fill-current')} />
          </button>
          <div className="relative" ref={menuRef}>
            <button type="button" onClick={() => setMenuOpen((v) => !v)}
              aria-label="More options"
              aria-expanded={menuOpen}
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
      className="group/card relative rounded-xl card-surface p-3 transition-all duration-300 hover:-translate-y-1"
      onContextMenu={(e) => {
        e.preventDefault();
        setMenuOpen(true);
      }}
    >
      <Link href={ROUTES.TRACK(track.id)} className="block space-y-3">
        <div className="relative aspect-square overflow-hidden rounded-md bg-secondary">
          <CoverImage src={track.coverUrl} alt={track.title} type="track" size="xl" />
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); handlePlay(); }}
            aria-label={isActive ? 'Pause' : `Play ${track.title}`}
            className={cn(
              'absolute bottom-2 right-2 flex h-10 w-10 items-center justify-center rounded-full',
              'bg-primary text-primary-foreground shadow-lg shadow-black/40',
              'translate-y-2 opacity-0 transition-all duration-200',
              'group-hover/card:translate-y-0 group-hover/card:opacity-100',
              isCurrent && 'translate-y-0 opacity-100',
            )}
          >
            {isActive
              ? <Pause className="h-4 w-4 fill-current" />
              : <Play className="h-4 w-4 fill-current translate-x-px" />}
          </button>
        </div>
        <div className="px-1">
          <p className={cn('truncate text-sm font-medium', isCurrent && 'text-primary')}>
            {track.title}
          </p>
          <p className="truncate text-xs text-muted-foreground mt-0.5">
            {track.artist.stageName}
          </p>
        </div>
      </Link>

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
