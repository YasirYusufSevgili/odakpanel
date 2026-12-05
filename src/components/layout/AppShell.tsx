import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  Download,
  LogOut,
  Menu,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { MODULES, resolveModuleFromPath } from '../../modules/registry';
import {
  exportUserDataJson,
  validateImportedData,
} from '../../services/storage';
import type { ModuleId } from '../../types';
import { ThemeToggle } from '../ui/ThemeToggle';

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'OP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AppShell() {
  const { user, logout } = useAuth();
  const { data, importData } = useData();
  const { showToast } = useToast();

  const [activeModule, setActiveModule] = useState<ModuleId>(() =>
    resolveModuleFromPath(window.location.pathname)
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      setActiveModule(resolveModuleFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (moduleId: ModuleId) => {
    const target = MODULES.find((m) => m.id === moduleId);
    setActiveModule(moduleId);
    setMobileMenuOpen(false);
    if (target && window.location.pathname !== target.path) {
      window.history.pushState(null, '', target.path);
    }
  };

  const handleExport = () => {
    if (!user) return;
    const json = exportUserDataJson(user, data);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateTag = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `odakpanel-yedek-${dateTag}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Tüm veriler JSON yedeği olarak indirildi.');
  };

  const handleImportChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const result = validateImportedData(parsed);
      if (!result.ok) {
        showToast(result.error, 'error');
        return;
      }
      importData(result.data);
      setMobileMenuOpen(false);
      showToast('Veriler yedekten başarıyla geri yüklendi!');
    } catch {
      showToast('Geçerli bir JSON dosyası okunamadı.', 'error');
    }
  };

  const currentModule =
    MODULES.find((m) => m.id === activeModule) || MODULES[0];
  const ActiveComponent = currentModule.component;

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand + User Profile */}
      <div className="px-4 pt-5 pb-4 border-b border-zinc-200/80 dark:border-white/[0.06]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white shadow-sm shadow-indigo-500/25">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 block leading-none">
                OdakPanel
              </span>
              <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
                Kişisel Çalışma Alanı
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Menüyü kapat"
            className="lg:hidden p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-zinc-200/80 dark:border-white/[0.06] bg-zinc-50/80 dark:bg-white/[0.03] px-2.5 py-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/15 border border-indigo-500/25 text-indigo-600 dark:text-indigo-300 flex items-center justify-center text-xs font-semibold shrink-0">
            {getInitials(user?.fullName || '')}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
              {user?.fullName}
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
              @{user?.username}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
          Modüller
        </p>
        {MODULES.map((mod) => {
          const Icon = mod.icon;
          const isActive = mod.id === activeModule;
          const count = mod.getBadgeCount ? mod.getBadgeCount(data) : undefined;
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => navigate(mod.id)}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                isActive
                  ? 'bg-indigo-600/10 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100/80 dark:hover:bg-white/[0.04] border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive
                      ? 'text-indigo-600 dark:text-indigo-400'
                      : 'text-zinc-400 dark:text-zinc-500'
                  }`}
                />
                <span className="truncate">{mod.label}</span>
              </span>
              {typeof count === 'number' && count > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] tabular-nums ${
                    isActive
                      ? 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-200'
                      : 'bg-zinc-100 dark:bg-white/[0.06] text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Backup & Logout */}
      <div className="p-3 border-t border-zinc-200/80 dark:border-white/[0.06] space-y-1.5">
        <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
          Veri Yedekleme
        </p>
        <button
          type="button"
          onClick={handleExport}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.05] transition-colors"
        >
          <Download className="w-3.5 h-3.5 text-zinc-400" />
          <span>Verileri Dışa Aktar</span>
        </button>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.05] transition-colors"
        >
          <Upload className="w-3.5 h-3.5 text-zinc-400" />
          <span>Verileri İçe Aktar</span>
        </button>

        <div className="pt-1.5 mt-1.5 border-t border-zinc-200/70 dark:border-white/[0.06]">
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Çıkış Yap</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FAFAFB] dark:bg-[#0B0C0F] text-zinc-900 dark:text-zinc-100">
      {/* Hidden JSON import input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        onChange={handleImportChange}
        className="hidden"
      />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 border-r border-zinc-200/80 dark:border-white/[0.06] bg-white/90 dark:bg-[#0F1117]/95 backdrop-blur-xl z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full bg-white dark:bg-[#0F1117] border-r border-zinc-200 dark:border-white/[0.08] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen pb-16 lg:pb-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 h-14 px-4 sm:px-6 border-b border-zinc-200/80 dark:border-white/[0.06] bg-white/80 dark:bg-[#0B0C0F]/80 backdrop-blur-xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Menüyü aç"
              className="lg:hidden p-2 -ml-1 rounded-xl border border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-zinc-300"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-200 truncate">
                Hoş geldin,{' '}
                <span className="font-semibold text-zinc-900 dark:text-white">
                  {user?.fullName}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-lg border border-zinc-200/80 dark:border-white/[0.07] bg-zinc-50 dark:bg-white/[0.03] text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              {currentModule.label}
            </span>
            <ThemeToggle />
          </div>
        </header>

        {/* Active Module Content */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <ActiveComponent onNavigate={navigate} />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-zinc-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-[#0F1117]/95 backdrop-blur-xl px-1 py-1 grid grid-cols-6">
        {MODULES.map((mod) => {
          const Icon = mod.icon;
          const isActive = mod.id === activeModule;
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => navigate(mod.id)}
              className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-lg text-[10px] font-medium transition-colors ${
                isActive
                  ? 'text-indigo-600 dark:text-indigo-400'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="truncate max-w-full px-0.5">
                {mod.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
