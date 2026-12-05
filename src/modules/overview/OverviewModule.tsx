import { useState, type KeyboardEvent } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  FolderKanban,
  Pencil,
  Sparkles,
  Target,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import type { JournalMood, ModuleId } from '../../types';
import { Badge } from '../../components/ui/Badge';

const MOOD_LABELS: Record<JournalMood, string> = {
  harika: 'Harika',
  iyi: 'İyi',
  normal: 'Normal',
  yorgun: 'Yorgun',
  odaklanmis: 'Odaklanmış',
};

function formatTurkishDate(dateStr: string): string {
  try {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    return new Intl.DateTimeFormat('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(dt);
  } catch {
    return dateStr;
  }
}

export function OverviewModule({
  onNavigate,
}: {
  onNavigate: (module: ModuleId) => void;
}) {
  const { user } = useAuth();
  const { data, updateDailyFocus } = useData();
  const { showToast } = useToast();

  const [editingFocus, setEditingFocus] = useState(false);
  const [focusDraft, setFocusDraft] = useState(data.dailyFocus.text);

  const todayFormatted = new Intl.DateTimeFormat('tr-TR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const activeProjects = data.projects.filter((p) => p.status !== 'tamamlandi');
  const completedProjectsCount = data.projects.filter(
    (p) => p.status === 'tamamlandi'
  ).length;
  const learningActiveCount = data.learning.filter(
    (l) => l.status !== 'tamamlandi'
  ).length;
  const dreamsPendingCount = data.dreams.filter((d) => !d.achieved).length;

  const latestJournal = [...data.journal].sort((a, b) =>
    b.date.localeCompare(a.date)
  )[0];

  const startEditFocus = () => {
    setFocusDraft(data.dailyFocus.text);
    setEditingFocus(true);
  };

  const saveFocus = () => {
    const trimmed = focusDraft.trim();
    updateDailyFocus({ text: trimmed });
    setEditingFocus(false);
    if (trimmed !== data.dailyFocus.text) {
      showToast('Günün odağı güncellendi.');
    }
  };

  const handleFocusKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      saveFocus();
    } else if (e.key === 'Escape') {
      setEditingFocus(false);
      setFocusDraft(data.dailyFocus.text);
    }
  };

  const statCards: {
    label: string;
    value: number;
    hint: string;
    icon: typeof FolderKanban;
    accent: string;
    target: ModuleId;
  }[] = [
    {
      label: 'Aktif Projeler',
      value: activeProjects.length,
      hint: `${data.projects.length} toplam proje`,
      icon: FolderKanban,
      accent: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20',
      target: 'projects',
    },
    {
      label: 'Tamamlanan Projeler',
      value: completedProjectsCount,
      hint: 'Başarıyla bitirilen',
      icon: CheckCircle2,
      accent: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
      target: 'projects',
    },
    {
      label: 'Öğrenilecek Konular',
      value: learningActiveCount,
      hint: `${data.learning.length} kayıtlı konu`,
      icon: BookOpen,
      accent: 'text-sky-500 bg-sky-500/10 border-sky-500/20',
      target: 'learning',
    },
    {
      label: 'Bekleyen Hayaller',
      value: dreamsPendingCount,
      hint: `${data.dreams.filter((d) => d.achieved).length} gerçekleşti`,
      icon: Compass,
      accent: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
      target: 'dreams',
    },
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 capitalize">
            {todayFormatted}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 mt-0.5">
            Merhaba, {user?.fullName}
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
          <span>{data.ideas.length} fikir havuzda bekliyor</span>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.target)}
              className="group text-left rounded-2xl border border-zinc-200/80 dark:border-white/[0.07] bg-white dark:bg-[#11131A] p-4 hover:border-zinc-300 dark:hover:border-white/[0.15] transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {card.label}
                </span>
                <div
                  className={`w-8 h-8 rounded-lg border flex items-center justify-center ${card.accent}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                  {card.value}
                </span>
                <span className="text-[11px] text-zinc-400 dark:text-zinc-500 group-hover:text-indigo-500 transition-colors">
                  {card.hint}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Daily Focus Card */}
      <div className="rounded-2xl border border-zinc-200/80 dark:border-white/[0.07] bg-gradient-to-br from-white to-zinc-50/80 dark:from-[#12151E] dark:to-[#101219] p-5">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-500">
              <Target className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Günün Odağı
              </h2>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Bugün tamamlamak istediğin en önemli hedef
              </p>
            </div>
          </div>

          {!editingFocus && (
            <button
              type="button"
              onClick={startEditFocus}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Düzenle</span>
            </button>
          )}
        </div>

        {editingFocus ? (
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              autoFocus
              value={focusDraft}
              onChange={(e) => setFocusDraft(e.target.value)}
              onKeyDown={handleFocusKeyDown}
              placeholder="Bugünkü ana odağını yaz..."
              className="flex-1 px-3.5 py-2 text-sm rounded-xl border border-indigo-400 dark:border-indigo-500/50 bg-white dark:bg-[#0B0C0F] text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={saveFocus}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors"
              >
                Kaydet
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingFocus(false);
                  setFocusDraft(data.dailyFocus.text);
                }}
                className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-white/[0.08] text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.05]"
              >
                İptal
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-xl border border-zinc-200/70 dark:border-white/[0.06] bg-white/80 dark:bg-black/20 px-4 py-3">
            <button
              type="button"
              onClick={() =>
                updateDailyFocus({ completed: !data.dailyFocus.completed })
              }
              aria-label="Günün odağını tamamlandı olarak işaretle"
              className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                data.dailyFocus.completed
                  ? 'bg-emerald-500 border-emerald-500 text-white'
                  : 'border-zinc-300 dark:border-white/20 hover:border-indigo-400'
              }`}
            >
              {data.dailyFocus.completed && <Check className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={startEditFocus}
              className="flex-1 text-left text-sm"
            >
              {data.dailyFocus.text ? (
                <span
                  className={
                    data.dailyFocus.completed
                      ? 'line-through text-zinc-400 dark:text-zinc-500'
                      : 'text-zinc-800 dark:text-zinc-100 font-medium'
                  }
                >
                  {data.dailyFocus.text}
                </span>
              ) : (
                <span className="text-zinc-400 dark:text-zinc-500 italic">
                  Henüz bir odak belirlenmedi — eklemek için tıklayın...
                </span>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Bottom 2-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Active Projects Preview */}
        <div className="lg:col-span-7 rounded-2xl border border-zinc-200/80 dark:border-white/[0.07] bg-white dark:bg-[#11131A] p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Devam Eden Projeler
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Üzerinde çalışılan veya planlanan projelerin özeti
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              <span>Tümünü Gör</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {activeProjects.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-8 text-center">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Şu an aktif projeniz bulunmuyor.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="mt-3 px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-white/[0.06] text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-white/[0.1] transition-colors"
              >
                Yeni Proje Ekle
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {activeProjects.slice(0, 4).map((project) => (
                <div
                  key={project.id}
                  onClick={() => onNavigate('projects')}
                  className="cursor-pointer rounded-xl border border-zinc-200/70 dark:border-white/[0.06] bg-zinc-50/70 dark:bg-white/[0.02] p-3.5 hover:border-zinc-300 dark:hover:border-white/[0.12] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                      {project.title}
                    </span>
                    <Badge
                      tone={
                        project.status === 'devam_ediyor' ? 'indigo' : 'amber'
                      }
                    >
                      {project.status === 'devam_ediyor'
                        ? 'Devam Ediyor'
                        : 'Planlanıyor'}
                    </Badge>
                  </div>
                  <div className="mt-2.5 flex items-center gap-3">
                    <div className="flex-1 h-1.5 rounded-full bg-zinc-200 dark:bg-white/[0.08] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-500 transition-all duration-300"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 tabular-nums w-9 text-right">
                      %{project.progress}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Latest Journal Preview */}
        <div className="lg:col-span-5 rounded-2xl border border-zinc-200/80 dark:border-white/[0.07] bg-white dark:bg-[#11131A] p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Son Günlük Notu
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                En güncel kişisel yansıma
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('journal')}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              <span>Günlüğe Git</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {!latestJournal ? (
            <div className="flex-1 flex flex-col items-center justify-center py-8 text-center">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Henüz günlük kaydı eklemediniz.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('journal')}
                className="mt-3 px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-white/[0.06] text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-white/[0.1] transition-colors"
              >
                İlk Notunu Yaz
              </button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-between rounded-xl border border-zinc-200/70 dark:border-white/[0.06] bg-zinc-50/70 dark:bg-white/[0.02] p-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    {formatTurkishDate(latestJournal.date)}
                  </span>
                  <Badge tone="sky">{MOOD_LABELS[latestJournal.mood]}</Badge>
                </div>
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {latestJournal.title || 'Başlıksız Kayıt'}
                </h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed line-clamp-4">
                  {latestJournal.content}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('journal')}
                className="mt-4 self-start text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Devamını oku →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
