import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  FileBarChart2,
  KeyRound,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Menu,
  Moon,
  Radar,
  Search,
  Settings,
  Share2,
  Shield,
  ShieldAlert,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import CyberBackground from './CyberBackground';

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Digital Footprint Scanner', to: '/scanner', icon: Radar },
  { label: 'Privacy Risk Analysis', to: '/risk-analysis', icon: ShieldAlert },
  { label: 'Social Media Analysis', to: '/social-media', icon: Share2 },
  { label: 'Password Security', to: '/password-security', icon: KeyRound },
  { label: 'Security Recommendations', to: '/recommendations', icon: Lightbulb },
  { label: 'Privacy Reports', to: '/reports', icon: FileBarChart2 },
  { label: 'Settings', to: '/settings', icon: Settings },
];

const SECURITY_TIPS = [
  'Tip: Replace SMS 2FA with an authenticator app or hardware passkey.',
  'Tip: Strip EXIF location metadata before uploading photos publicly.',
  'Tip: Use unique email aliases for newsletters and retail checkouts.',
  'Tip: Audit connected OAuth apps every 90 days and revoke stale access.',
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTipIndex((i) => (i + 1) % SECURITY_TIPS.length);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    notify('Signed out securely.', 'info');
    navigate('/login');
  };

  const filteredNav = searchQuery.trim()
    ? NAV_ITEMS.filter((item) =>
        item.label.toLowerCase().includes(searchQuery.trim().toLowerCase())
      )
    : NAV_ITEMS;

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (filteredNav.length > 0) {
      navigate(filteredNav[0].to);
      setSearchQuery('');
    }
  };

  const SidebarContent = ({ isMobile = false }) => (
    <div className="flex flex-col h-full">
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800/80">
        <NavLink to="/" className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#00E5A8] to-[#00B8FF] flex items-center justify-center shrink-0 shadow-glow">
            <Shield className="w-5 h-5 text-[#080D18]" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="leading-tight truncate">
              <span className="font-display font-bold text-sm tracking-tight text-slate-900 dark:text-white block truncate">
                Digital Footprint
              </span>
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#00A87A] dark:text-[#00E5A8] block">
                Privacy Analyzer
              </span>
            </div>
          )}
        </NavLink>

        {!isMobile ? (
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800/70 transition-colors"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        ) : (
          <button
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5" aria-label="Primary Navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              title={collapsed && !isMobile ? item.label : undefined}
              className={({ isActive }) =>
                `group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-[#00E5A8]/20 to-[#00B8FF]/10 text-[#009970] dark:text-[#00E5A8] border border-[#00E5A8]/35 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white border border-transparent'
                }`
              }
            >
              <Icon className="w-5 h-5 shrink-0" />
              {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-200/80 dark:border-slate-800/80">
        <button
          onClick={handleLogout}
          title={collapsed && !isMobile ? 'Logout' : undefined}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-600 dark:text-[#FF4D6D] hover:bg-rose-500/10 transition-colors"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          {(!collapsed || isMobile) && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex text-slate-900 dark:text-[#F8FAFC]">
      <CyberBackground variant="app" />

      {/* Desktop Sidebar */}
      <aside
        className={`no-print hidden lg:flex flex-col shrink-0 sticky top-0 h-screen glass-card border-r border-slate-200/80 dark:border-slate-800/80 transition-all duration-300 z-30 ${
          collapsed ? 'w-20' : 'w-68 w-[268px]'
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="no-print fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="relative w-72 max-w-[85vw] h-full bg-white dark:bg-[#0B1220] border-r border-slate-200 dark:border-slate-800 z-10"
            >
              <SidebarContent isMobile />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="no-print sticky top-0 z-20 h-16 glass-card border-b border-slate-200/80 dark:border-slate-800/80 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <form onSubmit={handleSearchSubmit} className="relative max-w-xs w-full hidden sm:block">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Quick jump to tool..."
                className="w-full pl-9 pr-3 py-1.5 text-sm rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 focus:border-[#00E5A8] focus:ring-0 text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
              />
            </form>

            <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#00B8FF]/10 border border-[#00B8FF]/25 text-xs text-slate-700 dark:text-slate-200 truncate">
              <Sparkles className="w-3.5 h-3.5 text-[#00B8FF] shrink-0" />
              <span className="truncate">{SECURITY_TIPS[tipIndex]}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white/60 dark:bg-slate-900/60 hover:border-[#00E5A8]/50 transition-colors"
              aria-label="Toggle color theme"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#FFB020]" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </button>

            <NavLink
              to="/settings"
              className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 hover:border-[#00B8FF]/40 transition-colors"
            >
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#00E5A8] to-[#8B5CF6] flex items-center justify-center text-xs font-bold text-[#080D18]">
                {(user?.name || 'U').slice(0, 2).toUpperCase()}
              </div>
              <div className="hidden sm:block text-left leading-tight">
                <p className="text-xs font-semibold text-slate-900 dark:text-white truncate max-w-[120px]">
                  {user?.name || 'User'}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                  {user?.role || 'Analyst'}
                </p>
              </div>
            </NavLink>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto print-only-full">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
