'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home, Search, Compass, Library, Heart, History,
  Upload, LayoutDashboard, ChevronLeft, ChevronRight, Plus,
} from 'lucide-react';
import { cn } from '@/lib/utils/index';
import { ROUTES } from '@/lib/constants';
import { useUIStore } from '@/stores/ui.store';
import { useAuthStore } from '@/stores/auth.store';
import { useMyPlaylists } from '@/hooks/use-playlists';
import { SidebarWordmark } from './sidebar-wordmark';
import { CoverImage } from '@/components/shared/cover-image';
import { useLocale } from '@/providers/locale-provider';
import type { MessageKey } from '@/lib/i18n/messages';

interface NavItem { labelKey: MessageKey; href: string; icon: React.ElementType; roles?: string[] }

const PRIMARY_NAV: NavItem[] = [
  { labelKey: 'navigation.home',    href: ROUTES.HOME,    icon: Home },
  { labelKey: 'navigation.discover', href: ROUTES.BROWSE,   icon: Compass },
  { labelKey: 'navigation.search',  href: ROUTES.SEARCH,  icon: Search },
  { labelKey: 'navigation.library', href: ROUTES.LIBRARY, icon: Library },
];

const PERSONAL_NAV: NavItem[] = [
  { labelKey: 'navigation.favourites', href: ROUTES.FAVORITES, icon: Heart },
  { labelKey: 'navigation.history',    href: ROUTES.HISTORY,   icon: History },
  { labelKey: 'navigation.upload',     href: ROUTES.UPLOAD,    icon: Upload, roles: ['ARTIST', 'ADMIN'] },
];

const ADMIN_NAV: NavItem[] = [
  { labelKey: 'navigation.dashboard', href: ROUTES.ADMIN, icon: LayoutDashboard },
];

function NavLink({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const { t } = useLocale();
  const pathname = usePathname();
  const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
  const Icon = item.icon;
  return (
    <Link href={item.href} title={collapsed ? t(item.labelKey) : undefined}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'group relative flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 select-none',
        isActive
          ? 'bg-primary/10 text-foreground'
          : 'text-muted-foreground hover:bg-secondary/70 hover:text-foreground',
        collapsed && 'justify-center px-2',
      )}>
      {/* Active left-edge indicator (premium streaming style) */}
      {isActive && (
        <span aria-hidden
          className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-primary" />
      )}
      <Icon className={cn('shrink-0 transition-colors', collapsed ? 'h-5 w-5' : 'h-4 w-4',
        isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground')} aria-hidden />
      {!collapsed && <span className="truncate">{t(item.labelKey)}</span>}
    </Link>
  );
}

function SectionLabel({ label, collapsed }: { label: string; collapsed: boolean }) {
  if (collapsed) return <div className="my-2 h-px bg-border mx-2" />;
  return <p className="mt-5 mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">{label}</p>;
}

function PlaylistList({ collapsed }: { collapsed: boolean }) {
  const { data } = useMyPlaylists({ limit: 8 });
  const pathname = usePathname();
  if (collapsed || !data?.items.length) return null;
  return (
    <div className="mt-1 space-y-0.5">
      {data.items.map((pl) => {
        const href = ROUTES.PLAYLIST(pl.id);
        const isActive = pathname === href;
        return (
          <Link key={pl.id} href={href} aria-current={isActive ? 'page' : undefined}
            className={cn('flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors duration-150 truncate',
              isActive ? 'text-foreground bg-secondary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/70')}>
            <span className="h-7 w-7 shrink-0 overflow-hidden rounded border border-border/70" aria-hidden>
              <CoverImage src={pl.coverUrl} alt="" type="playlist" size="xs" className="h-7 w-7 rounded-[5px]" />
            </span>
            <span className="truncate">{pl.title}</span>
          </Link>
        );
      })}
    </div>
  );
}

export function Sidebar() {
  const { t } = useLocale();
  const { sidebarCollapsed, toggleSidebar } = useUIStore();
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'ADMIN';

  return (
    <aside className={cn('hidden lg:flex flex-col bg-sidebar-bg border-r border-border transition-[width] duration-200 ease-in-out shrink-0',
      sidebarCollapsed ? 'w-[76px]' : 'w-[248px]')} aria-label={t("common.openNavigation")}>
      {/* Wordmark + collapse */}
      <div className={cn('flex h-16 items-center border-b border-border/70 px-3',
        sidebarCollapsed ? 'justify-center' : 'justify-between')}>
        {!sidebarCollapsed && <SidebarWordmark />}
        <button onClick={toggleSidebar} aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors shrink-0">
          {sidebarCollapsed ? <ChevronRight className="h-4 w-4" aria-hidden /> : <ChevronLeft className="h-4 w-4" aria-hidden />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-2 py-3">
        <div className="space-y-0.5">
          {PRIMARY_NAV.map((item) => <NavLink key={item.href} item={item} collapsed={sidebarCollapsed} />)}
        </div>

        <SectionLabel label={t("navigation.yourMusic")} collapsed={sidebarCollapsed} />
        <div className="space-y-0.5">
          {PERSONAL_NAV
            .filter((item) => !item.roles || (user && item.roles.includes(user.role)))
            .map((item) => <NavLink key={item.href} item={item} collapsed={sidebarCollapsed} />)}
        </div>

        {!sidebarCollapsed && (
          <>
            <div className="mt-5 mb-1.5 flex items-center justify-between px-3">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">{t("navigation.playlists")}</p>
              <Link href={ROUTES.LIBRARY} title={t("navigation.playlists")} className="rounded p-0.5 text-muted-foreground hover:text-foreground transition-colors">
                <Plus className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
            <PlaylistList collapsed={sidebarCollapsed} />
          </>
        )}

        {isAdmin && (
          <>
            <SectionLabel label={t("navigation.admin")} collapsed={sidebarCollapsed} />
            <div className="space-y-0.5">
              {ADMIN_NAV.map((item) => <NavLink key={item.href} item={item} collapsed={sidebarCollapsed} />)}
            </div>
          </>
        )}
      </nav>
    </aside>
  );
}
