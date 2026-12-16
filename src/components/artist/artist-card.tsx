'use client';

import Link from 'next/link';
import { formatCount } from '@/lib/utils/index';
import { CoverImage } from '@/components/shared/cover-image';
import { ROUTES } from '@/lib/constants';
import type { ArtistResponse } from '@/types';

interface ArtistCardProps {
  artist: ArtistResponse;
}

export function ArtistCard({ artist }: ArtistCardProps) {
  return (
    <Link href={ROUTES.ARTIST(artist.id)} className="group flex flex-col gap-3 rounded-xl card-surface p-3 text-center transition-all duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <div className="relative mx-auto aspect-square w-full overflow-hidden rounded-full bg-secondary shadow-md">
        <CoverImage src={artist.bannerUrl ?? null} alt={artist.stageName} type="artist" size="xl" />
        <div className="absolute inset-0 rounded-full ring-2 ring-transparent group-hover:ring-primary/40 transition-all duration-200" />
      </div>
      <div className="px-1">
        <p className="truncate text-sm font-semibold group-hover:text-primary transition-colors">
          {artist.stageName}
        </p>
        <p className="truncate text-xs text-muted-foreground mt-0.5">
          {formatCount(artist.monthlyListeners)} monthly listeners
        </p>
      </div>
    </Link>
  );
}
