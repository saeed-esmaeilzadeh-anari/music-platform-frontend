import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils/index';

interface SectionHeaderProps {
  title: string;
  seeAllHref?: string;
  seeAllLabel?: string;
  className?: string;
}

export function SectionHeader({ title, seeAllHref, seeAllLabel = 'See all', className }: SectionHeaderProps) {
  return (
    <div className={cn('flex items-end justify-between mb-4', className)}>
      <h2 className="text-xl sm:text-2xl font-bold tracking-tight truncate">{title}</h2>
      {seeAllHref && (
        <Link
          href={seeAllHref}
          className="flex items-center gap-0.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground hover:text-primary transition-colors shrink-0 ml-4 pb-1"
        >
          {seeAllLabel}
          <ChevronRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      )}
    </div>
  );
}
