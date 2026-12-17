'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Compass, Search, Library } from 'lucide-react';
import { cn } from '@/lib/utils/index';
import { ROUTES } from '@/lib/constants';
import { useLocale } from '@/providers/locale-provider';
import type { MessageKey } from '@/lib/i18n/messages';

const ITEMS: { labelKey: MessageKey; href: string; icon: React.ElementType }[] = [
  { labelKey: 'navigation.home',    href: ROUTES.HOME,    icon: Home },
  { labelKey: 'navigation.discover', href: ROUTES.BROWSE,   icon: Compass },
  { labelKey: 'navigation.search',  href: ROUTES.SEARCH,  icon: Search },
  { labelKey: 'navigation.library', href: ROUTES.LIBRARY, icon: Library },
];

/**
 * BottomNav — mobile-only primary navigation (matches the premium mobile
 * reference: Home / Search / Library as a fixed bottom bar). Rendered inside
 * the (app) flex column below the PlayerBar so nothing ever overlaps.
 */
export function BottomNav() {
  const { t } = useLocale();
  const pathname = usePathname();

  return (
    <nav
      aria-label={t('common.openNavigation')}
      className="grid h-14 shrink-0 grid-cols-4 items-stretch border-t border-border/60 bg-sidebar-bg pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {ITEMS.map(({ labelKey, href, icon: Icon }) => {
        const isActive = pathname === href || pathname.startsWith(href + '/');
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'relative flex min-w-0 flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-medium transition-colors',
              isActive ? 'text-primary' : 'text-muted-foreground active:text-foreground',
            )}
          >
            <Icon className="h-5 w-5" aria-hidden />
            <span className="truncate">{t(labelKey)}</span>
            {isActive && (
              <span aria-hidden className="absolute top-0 h-0.5 w-8 rounded-full bg-primary" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
