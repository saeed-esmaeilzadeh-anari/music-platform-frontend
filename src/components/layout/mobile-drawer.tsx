'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X, Home, Search, Compass, Library, Heart, History, Upload, LayoutDashboard } from 'lucide-react';
import { cn } from '@/lib/utils/index';
import { ROUTES } from '@/lib/constants';
import { useUIStore } from '@/stores/ui.store';
import { useAuthStore } from '@/stores/auth.store';
import { SidebarWordmark } from './sidebar-wordmark';
import { useLocale } from '@/providers/locale-provider';
import type { MessageKey } from '@/lib/i18n/messages';

interface DrawerItem { labelKey: MessageKey; href: string; icon: React.ElementType }

const NAV: DrawerItem[] = [
  { labelKey: 'navigation.home',       href: ROUTES.HOME,        icon: Home },
  { labelKey: 'navigation.discover',    href: ROUTES.BROWSE,       icon: Compass },
  { labelKey: 'navigation.search',     href: ROUTES.SEARCH,      icon: Search },
  { labelKey: 'navigation.library',    href: ROUTES.LIBRARY,     icon: Library },
  { labelKey: 'navigation.favourites', href: ROUTES.FAVORITES,   icon: Heart },
  { labelKey: 'navigation.history',    href: ROUTES.HISTORY,     icon: History },
];

const ARTIST_NAV: DrawerItem[] = [
  { labelKey: 'navigation.upload',     href: ROUTES.UPLOAD,      icon: Upload },
];

const ADMIN_NAV: DrawerItem[] = [
  { labelKey: 'navigation.dashboard',  href: ROUTES.ADMIN,       icon: LayoutDashboard },
];

function DrawerLink({ item, active, onSelect }: { item: DrawerItem; active: boolean; onSelect: () => void }) {
  const { t } = useLocale();
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onSelect}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
        active
          ? 'bg-primary/10 text-foreground'
          : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
      )}
    >
      {active && (
        <span aria-hidden className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-primary" />
      )}
      <Icon className={cn('h-4 w-4 shrink-0', active && 'text-primary')} aria-hidden />
      {t(item.labelKey)}
    </Link>
  );
}

export function MobileDrawer() {
  const { mobileDrawerOpen, closeMobileDrawer } = useUIStore();
  const { user } = useAuthStore();
  const { t } = useLocale();
  const pathname = usePathname();

  // Close drawer on route change
  useEffect(() => { closeMobileDrawer(); }, [pathname, closeMobileDrawer]);

  // Lock body scroll when open
  useEffect(() => {
    document.body.style.overflow = mobileDrawerOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileDrawerOpen]);

  if (!mobileDrawerOpen) return null;

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/');

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/70 lg:hidden animate-fade-in"
        aria-hidden
        onClick={closeMobileDrawer}
      />

      {/* Drawer panel */}
      <div
        role="dialog"
        aria-label="Navigation"
        aria-modal="true"
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-72 flex-col',
          'bg-sidebar-bg border-r border-border',
          'lg:hidden animate-slide-in-right',
          // Override direction: slide from left
          '[animation-name:slide-in-left]',
        )}
      >
        {/* Header */}
        <div className="flex h-16 items-center justify-between border-b border-border/70 px-4">
          <SidebarWordmark />
          <button
            onClick={closeMobileDrawer}
            aria-label={t('common.close')}
            className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5" aria-label={t('common.openNavigation')}>
          {NAV.map((item) => (
            <DrawerLink key={item.labelKey} item={item} active={isActive(item.href)} onSelect={closeMobileDrawer} />
          ))}

          {(user?.role === 'ARTIST' || user?.role === 'ADMIN') && (
            <>
              <p className="mt-4 mb-1 px-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
                Artist
              </p>
              {ARTIST_NAV.map((item) => (
                <DrawerLink key={item.labelKey} item={item} active={isActive(item.href)} onSelect={closeMobileDrawer} />
              ))}
            </>
          )}

          {user?.role === 'ADMIN' && (
            <>
              <p className="mt-4 mb-1 px-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
                Admin
              </p>
              {ADMIN_NAV.map((item) => (
                <DrawerLink key={item.labelKey} item={item} active={isActive(item.href)} onSelect={closeMobileDrawer} />
              ))}
            </>
          )}
        </nav>
      </div>
    </>
  );
}
