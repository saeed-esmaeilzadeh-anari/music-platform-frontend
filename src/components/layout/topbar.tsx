'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';
import { Menu, Search, Bell, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils/index';
import { ROUTES } from '@/lib/constants';
import { useUIStore } from '@/stores/ui.store';
import { useAuthStore } from '@/stores/auth.store';
import { useUnreadNotificationCount } from '@/hooks/use-user-data';
import { UserMenu } from './user-menu';
import { LanguageSwitcher } from './language-switcher';
import { useLocale } from '@/providers/locale-provider';

// ─── Inline search bar ────────────────────────────────────────────────────────

function TopSearchBar() {
  const { t } = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const isSearchPage = pathname === ROUTES.SEARCH;
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    router.push(`${ROUTES.SEARCH}?q=${encodeURIComponent(q)}`);
  };

  // On search page, focus on mount
  useEffect(() => {
    if (isSearchPage) inputRef.current?.focus();
  }, [isSearchPage]);

  return (
    <form onSubmit={handleSubmit} role="search" className="flex-1 max-w-lg">
      <div className="relative">
        <Search
          className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
          aria-hidden
        />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("common.searchPlaceholder")}
          aria-label={t("common.searchMusic")}
          className={cn(
            'w-full rounded-full bg-secondary/80 border border-border/60',
            'ps-10 pe-10 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60',
            'outline-none transition-all duration-200',
            'hover:bg-secondary focus:border-primary/50 focus:bg-secondary focus:ring-2 focus:ring-ring/30',
          )}
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label={t("common.clearSearch")}
            className="absolute end-3 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-3.5 w-3.5" aria-hidden />
          </button>
        )}
      </div>
    </form>
  );
}

// ─── History nav buttons ──────────────────────────────────────────────────────

function HistoryButtons() {
  const { t } = useLocale();
  const router = useRouter();
  return (
    <div className="hidden sm:flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => router.back()}
        aria-label={t("common.goBack")}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-muted-foreground hover:text-foreground transition-colors"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden />
      </button>
      <button
        type="button"
        onClick={() => router.forward()}
        aria-label={t("common.goForward")}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-muted-foreground hover:text-foreground transition-colors"
      >
        <ChevronRight className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
}

// ─── Notification bell ────────────────────────────────────────────────────────

function NotificationBell() {
  const { t } = useLocale();
  const { data } = useUnreadNotificationCount();
  const unread = data?.count ?? 0;

  return (
    <Link
      href={ROUTES.NOTIFICATIONS}
      aria-label={unread > 0 ? `${unread} unread notifications` : t('common.notifications')}
      className={cn(
        'relative flex h-8 w-8 items-center justify-center rounded-full',
        'text-muted-foreground hover:text-foreground hover:bg-secondary',
        'transition-colors duration-150',
      )}
    >
      <Bell className="h-4 w-4" aria-hidden />
      {unread > 0 && (
        <span
          className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground"
          aria-hidden
        >
          {unread > 9 ? '9+' : unread}
        </span>
      )}
    </Link>
  );
}

// ─── TopBar ───────────────────────────────────────────────────────────────────

export function TopBar() {
  const { t } = useLocale();
  const { openMobileDrawer } = useUIStore();
  const { isAuthenticated } = useAuthStore();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border/60 bg-background/80 px-4 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">

      {/* Mobile hamburger */}
      <button
        type="button"
        onClick={openMobileDrawer}
        aria-label={t("common.openNavigation")}
        className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors lg:hidden"
      >
        <Menu className="h-5 w-5" aria-hidden />
      </button>

      {/* Back/forward — desktop */}
      <HistoryButtons />

      {/* Search */}
      <TopSearchBar />

      {/* Right actions */}
      <div className="flex items-center gap-1.5 ml-auto">
        <LanguageSwitcher compact />
        {isAuthenticated ? (
          <>
            <NotificationBell />
            <UserMenu />
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              href={ROUTES.LOGIN}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {t("common.signIn")}
            </Link>
            <Link
              href={ROUTES.REGISTER}
              className="rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity"
            >
              {t("common.signUp")}
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
