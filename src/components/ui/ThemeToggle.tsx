import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={isDark ? 'Açık Temaya Geç' : 'Koyu Temaya Geç'}
      aria-label={isDark ? 'Açık Temaya Geç' : 'Koyu Temaya Geç'}
      className={`inline-flex items-center justify-center w-9 h-9 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white/80 dark:bg-white/[0.04] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.08] hover:text-zinc-900 dark:hover:text-white transition-all ${className}`}
    >
      {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </button>
  );
}
