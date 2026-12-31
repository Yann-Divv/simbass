import { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  BarChart3,
  ClipboardList,
  Coins,
  Home,
  Leaf,
  LogOut,
  Menu,
  Recycle,
  ShieldCheck,
  Truck,
  Users,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cn } from '@/lib/utils';
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from './ui/sheet';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Badge } from './ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

interface AppShellProps {
  title: string;
  subtitle?: string;
  tone?: 'green' | 'dark';
  children: ReactNode;
}

interface NavItem {
  icon: typeof Wallet;
  label: string;
  to: string;
}

const NASABAH_NAV: NavItem[] = [
  { icon: Home, label: 'Dashboard', to: '/dashboard' },
  { icon: Wallet, label: 'Saldo & Tabungan', to: '/ledger' },
  { icon: ArrowDownToLine, label: 'Setoran Sampah', to: '/deposits' },
  { icon: ArrowUpFromLine, label: 'Penarikan Saldo', to: '/withdrawals' },
  { icon: Truck, label: 'Penjemputan', to: '/pickups' },
  { icon: Coins, label: 'Poin Reward', to: '/points' },
];

const STAFF_NAV: NavItem[] = [
  { icon: ShieldCheck, label: 'Panel Utama', to: '/admin' },
  { icon: ClipboardList, label: 'Kelola Setoran', to: '/deposits' },
  { icon: ArrowUpFromLine, label: 'Penarikan Saldo', to: '/withdrawals' },
  { icon: Truck, label: 'Penjemputan', to: '/pickups' },
  { icon: Coins, label: 'Poin Reward', to: '/points' },
  { icon: Users, label: 'Data Nasabah', to: '/nasabah' },
  { icon: Recycle, label: 'Jenis & Harga Sampah', to: '/waste-types' },
  { icon: BarChart3, label: 'Laporan', to: '/reports' },
];

const ROLE_LABEL: Record<string, string> = {
  NASABAH: 'Nasabah',
  PETUGAS: 'Petugas',
  ADMIN: 'Administrator',
};

/** Cek apakah item menu sedang aktif (termasuk sub-halaman seperti /deposits/new). */
function isActive(pathname: string, to: string) {
  return pathname === to || pathname.startsWith(`${to}/`);
}

function initials(name?: string) {
  if (!name) return 'SB';
  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export default function AppShell({ title, subtitle, tone = 'green', children }: AppShellProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const isStaff = user?.role === 'PETUGAS' || user?.role === 'ADMIN';
  const navItems = isStaff ? STAFF_NAV : NASABAH_NAV;
  const accent =
    tone === 'dark'
      ? 'bg-gradient-to-br from-slate-800 to-slate-600'
      : 'bg-gradient-to-br from-green-500 to-blue-500';

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-muted/40">
      {/* Sidebar tetap untuk layar besar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r bg-sidebar lg:flex">
        <SidebarContent
          navItems={navItems}
          accent={accent}
          indicatorId="sidebar-desktop"
          onNavigate={() => undefined}
        />
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur-md">
          <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
            {/* Tombol drawer untuk layar kecil */}
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="Buka menu navigasi"
                  className="inline-flex size-9 items-center justify-center rounded-lg border text-foreground transition-colors hover:bg-accent lg:hidden"
                >
                  <Menu className="size-5" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 gap-0 bg-sidebar p-0">
                <SheetTitle className="sr-only">Menu navigasi</SheetTitle>
                <SheetDescription className="sr-only">
                  Pilih halaman yang ingin Anda buka.
                </SheetDescription>
                <SidebarContent
                  navItems={navItems}
                  accent={accent}
                  indicatorId="sidebar-mobile"
                  onNavigate={() => setOpen(false)}
                />
              </SheetContent>
            </Sheet>

            <div className="min-w-0 flex-1">
              <h1 className="truncate font-heading text-base font-semibold sm:text-lg">{title}</h1>
              {subtitle && (
                <p className="truncate text-xs text-muted-foreground sm:text-sm">{subtitle}</p>
              )}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-full border py-1 pr-3 pl-1 transition-colors hover:bg-accent"
                >
                  <Avatar size="sm">
                    <AvatarFallback className="bg-gradient-to-br from-green-500 to-blue-500 text-[11px] font-semibold text-white">
                      {initials(user?.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-32 truncate text-sm font-medium sm:block">
                    {user?.name}
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-56">
                <DropdownMenuLabel>
                  <span className="block truncate font-medium text-foreground">{user?.name}</span>
                  <span className="block truncate text-xs">{user?.email}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/">Beranda</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={() => void handleLogout()}>
                  <LogOut className="size-4" />
                  Keluar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <motion.main
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6"
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
}

function SidebarContent({
  navItems,
  accent,
  indicatorId,
  onNavigate,
}: {
  navItems: NavItem[];
  accent: string;
  indicatorId: string;
  onNavigate: () => void;
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <>
      <div className="flex items-center gap-3 px-5 py-5">
        <div className={cn('flex size-10 items-center justify-center rounded-xl shadow-sm', accent)}>
          <Leaf className="size-5 text-white" />
        </div>
        <div className="min-w-0">
          <p className="font-heading text-base font-bold leading-tight">SIMBAS</p>
          <p className="truncate text-xs text-muted-foreground">Bank Sampah Digital</p>
        </div>
      </div>

      <Separator />

      <ScrollArea className="flex-1 px-3 py-4">
        <p className="px-3 pb-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
          Menu
        </p>
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const active = isActive(pathname, item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  active
                    ? 'text-sidebar-primary-foreground'
                    : 'text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                )}
              >
                {active && (
                  <motion.span
                    layoutId={indicatorId}
                    className={cn(
                      'absolute inset-0 -z-10 rounded-lg',
                      'bg-gradient-to-r from-green-500 to-blue-500',
                    )}
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
                <item.icon className="size-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </ScrollArea>

      <Separator />

      <div className="p-4">
        <Link
          to="/"
          onClick={onNavigate}
          className="mb-3 flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <Home className="size-3.5" />
          Kembali ke beranda
        </Link>
        <div className="flex items-center gap-3 rounded-xl border bg-card p-3">
          <Avatar size="sm">
            <AvatarFallback className="bg-gradient-to-br from-green-500 to-blue-500 text-[11px] font-semibold text-white">
              {initials(user?.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{user?.name}</p>
            <Badge variant="secondary" className="mt-0.5 h-4 px-1.5 text-[10px]">
              {user ? ROLE_LABEL[user.role] : '-'}
            </Badge>
          </div>
          <button
            type="button"
            onClick={() => void handleLogout()}
            aria-label="Keluar"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </>
  );
}
