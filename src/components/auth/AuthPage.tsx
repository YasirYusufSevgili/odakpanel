import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Sparkles,
  User,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { DEMO_PASSWORD, DEMO_USERNAME } from '../../data/seedData';
import { ThemeToggle } from '../ui/ThemeToggle';

type AuthTab = 'login' | 'register';

export function AuthPage() {
  const { login, register } = useAuth();
  const [tab, setTab] = useState<AuthTab>('login');

  // Login state
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  // Register state
  const [fullName, setFullName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const switchTab = (next: AuthTab) => {
    setTab(next);
    setError(null);
    setShowPassword(false);
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await login(loginUsername, loginPassword, rememberMe);
    setSubmitting(false);
    if (!res.ok && res.error) {
      setError(res.error);
    }
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await register(fullName, regUsername, regPassword);
    setSubmitting(false);
    if (!res.ok && res.error) {
      setError(res.error);
    }
  };

  const handleDemoLogin = async () => {
    setError(null);
    setSubmitting(true);
    const res = await login(DEMO_USERNAME, DEMO_PASSWORD, true);
    setSubmitting(false);
    if (!res.ok && res.error) {
      setError(res.error);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center px-4 py-10 overflow-hidden bg-[#FAFAFB] dark:bg-[#0B0C0F]">
      {/* Subtle ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[680px] h-[380px] rounded-full bg-indigo-500/12 dark:bg-indigo-500/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 right-1/4 w-[480px] h-[320px] rounded-full bg-violet-500/10 dark:bg-violet-500/10 blur-3xl"
      />

      {/* Top right theme toggle */}
      <div className="fixed top-4 right-4 z-20">
        <ThemeToggle />
      </div>

      {/* Centered Auth Card */}
      <div className="relative z-10 w-full max-w-[420px] animate-slideUp">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25 mb-3">
            <Sparkles className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            OdakPanel
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Kişisel gelişim, proje ve günlük takip alanınız
          </p>
        </div>

        {/* Glassmorphism Card */}
        <div className="rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] bg-white/80 dark:bg-[#12141B]/80 backdrop-blur-xl shadow-xl shadow-black/5 dark:shadow-black/50 p-6">
          {/* Segmented Tab Switcher */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200/60 dark:border-white/[0.05] mb-5">
            <button
              type="button"
              onClick={() => switchTab('login')}
              className={`py-2 text-xs font-medium rounded-lg transition-all ${
                tab === 'login'
                  ? 'bg-white dark:bg-[#1D202B] text-zinc-900 dark:text-zinc-100 shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              Giriş Yap
            </button>
            <button
              type="button"
              onClick={() => switchTab('register')}
              className={`py-2 text-xs font-medium rounded-lg transition-all ${
                tab === 'register'
                  ? 'bg-white dark:bg-[#1D202B] text-zinc-900 dark:text-zinc-100 shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              Kayıt Ol
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 dark:border-rose-500/25 bg-rose-50 dark:bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          {tab === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Kullanıcı Adı veya E-posta
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    placeholder="örn. demo veya ad@ornek.com"
                    autoComplete="username"
                    className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0F14] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Şifre
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="w-full pl-9 pr-10 py-2.5 text-sm rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0F14] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-zinc-300 dark:border-white/20 text-indigo-600 focus:ring-indigo-500/40 bg-transparent"
                />
                <span className="text-xs text-zinc-600 dark:text-zinc-400">
                  Beni Hatırla
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-medium transition-colors shadow-sm shadow-indigo-600/20"
              >
                <span>Giriş Yap</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                  İsim Soyisim
                </label>
                <div className="relative">
                  <UserCheck className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="örn. Ayşe Yılmaz"
                    autoComplete="name"
                    className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0F14] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Kullanıcı Adı veya E-posta
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    placeholder="örn. ayseyilmaz"
                    autoComplete="username"
                    className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0F14] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Şifre
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="En az 4 karakter"
                    autoComplete="new-password"
                    className="w-full pl-9 pr-10 py-2.5 text-sm rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0F14] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-medium transition-colors shadow-sm shadow-indigo-600/20"
              >
                <span>Hesap Oluştur</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* Demo Account Info Box */}
          <div className="mt-5 pt-4 border-t border-zinc-200/80 dark:border-white/[0.06]">
            <div className="rounded-xl border border-indigo-200/70 dark:border-indigo-500/20 bg-indigo-50/60 dark:bg-indigo-500/[0.07] p-3 flex items-center justify-between gap-3">
              <div className="text-xs">
                <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                  Hızlı Test İçin Demo Hesap
                </p>
                <p className="text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Kullanıcı:{' '}
                  <code className="font-mono text-indigo-600 dark:text-indigo-300">
                    {DEMO_USERNAME}
                  </code>{' '}
                  · Şifre:{' '}
                  <code className="font-mono text-indigo-600 dark:text-indigo-300">
                    {DEMO_PASSWORD}
                  </code>
                </p>
              </div>
              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={submitting}
                className="shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-white/[0.08] border border-zinc-200 dark:border-white/[0.1] text-zinc-800 dark:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-white/[0.14] transition-colors"
              >
                Demo Girişi
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-[11px] text-zinc-400 dark:text-zinc-500 mt-4">
          Tüm verileriniz yalnızca tarayıcınızda güvenle saklanır.
        </p>
      </div>
    </div>
  );
}
