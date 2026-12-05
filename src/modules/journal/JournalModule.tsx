import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  BatteryLow,
  BookText,
  Calendar,
  Flame,
  Meh,
  Plus,
  Save,
  Search,
  Smile,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import type { JournalEntry, JournalMood } from '../../types';

const MOOD_OPTIONS: {
  id: JournalMood;
  label: string;
  icon: typeof Sparkles;
  activeClass: string;
}[] = [
  {
    id: 'harika',
    label: 'Harika',
    icon: Sparkles,
    activeClass:
      'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/35',
  },
  {
    id: 'iyi',
    label: 'İyi',
    icon: Smile,
    activeClass:
      'bg-sky-500/15 text-sky-600 dark:text-sky-300 border-sky-500/35',
  },
  {
    id: 'normal',
    label: 'Normal',
    icon: Meh,
    activeClass:
      'bg-zinc-500/15 text-zinc-700 dark:text-zinc-200 border-zinc-400/40',
  },
  {
    id: 'yorgun',
    label: 'Yorgun',
    icon: BatteryLow,
    activeClass:
      'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/35',
  },
  {
    id: 'odaklanmis',
    label: 'Odaklanmış',
    icon: Flame,
    activeClass:
      'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border-indigo-500/35',
  },
];

function getTodayStr(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function formatDateLabel(dateStr: string): string {
  try {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    return new Intl.DateTimeFormat('tr-TR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(dt);
  } catch {
    return dateStr;
  }
}

export function JournalModule() {
  const { data, addJournalEntry, updateJournalEntry, deleteJournalEntry } =
    useData();
  const { showToast } = useToast();

  const sortedEntries = useMemo(
    () =>
      [...data.journal].sort((a, b) => {
        const cmp = b.date.localeCompare(a.date);
        return cmp !== 0 ? cmp : b.updatedAt.localeCompare(a.updatedAt);
      }),
    [data.journal]
  );

  const [selectedId, setSelectedId] = useState<string | null>(
    () => sortedEntries[0]?.id || null
  );
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [moodFilter, setMoodFilter] = useState<'all' | JournalMood>('all');

  // Editor state
  const [date, setDate] = useState(getTodayStr());
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState<JournalMood>('iyi');
  const [deleteTarget, setDeleteTarget] = useState<JournalEntry | null>(null);

  useEffect(() => {
    if (selectedId) {
      const found = sortedEntries.find((e) => e.id === selectedId);
      if (found) {
        setDate(found.date);
        setTitle(found.title);
        setContent(found.content);
        setMood(found.mood);
        return;
      }
      // Selected entry disappeared (e.g., deleted or account changed)
      setSelectedId(sortedEntries[0]?.id || null);
    }
  }, [selectedId, sortedEntries]);

  const startNewEntry = () => {
    setSelectedId(null);
    setDate(getTodayStr());
    setTitle('');
    setContent('');
    setMood('odaklanmis');
  };

  const selectEntry = (entry: JournalEntry) => {
    setSelectedId(entry.id);
    setDate(entry.date);
    setTitle(entry.title);
    setContent(entry.content);
    setMood(entry.mood);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) {
      showToast('Kaydetmek için başlık veya içerik yazın.', 'error');
      return;
    }

    if (selectedId) {
      updateJournalEntry(selectedId, {
        date: date || getTodayStr(),
        title: title.trim() || 'Günlük Notu',
        content: content.trim(),
        mood,
      });
      showToast('Günlük kaydı güncellendi.');
    } else {
      const created = addJournalEntry({
        date: date || getTodayStr(),
        title: title.trim() || 'Günlük Notu',
        content: content.trim(),
        mood,
      });
      setSelectedId(created.id);
      showToast('Yeni günlük kaydı oluşturuldu.');
    }
  };

  const filteredEntries = sortedEntries.filter((entry) => {
    if (dateFilter && entry.date !== dateFilter) return false;
    if (moodFilter !== 'all' && entry.mood !== moodFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.content.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const wordCount = content.trim()
    ? content.trim().split(/\s+/).length
    : 0;

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Kişisel Günlük
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Düşüncelerini, günlük yansımalarını ve ruh halini güvenle kaydet
          </p>
        </div>
        <button
          type="button"
          onClick={startNewEntry}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Yeni Günlük Kaydı</span>
        </button>
      </div>

      {/* Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: History & Filters */}
        <div className="lg:col-span-4 rounded-2xl border border-zinc-200/80 dark:border-white/[0.07] bg-white dark:bg-[#11131A] p-4 space-y-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Anahtar kelime ara..."
              className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50/70 dark:bg-[#0B0C0F] text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Calendar className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                aria-label="Tarihe göre filtrele"
                className="w-full pl-8 pr-2 py-1.5 text-xs rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50/70 dark:bg-[#0B0C0F] text-zinc-700 dark:text-zinc-200"
              />
            </div>
            {dateFilter && (
              <button
                type="button"
                onClick={() => setDateFilter('')}
                title="Tarih filtresini temizle"
                className="p-1.5 rounded-lg border border-zinc-200 dark:border-white/[0.08] text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1">
            <button
              type="button"
              onClick={() => setMoodFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                moodFilter === 'all'
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                  : 'bg-zinc-100 dark:bg-white/[0.04] text-zinc-600 dark:text-zinc-400'
              }`}
            >
              Tümü
            </button>
            {MOOD_OPTIONS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMoodFilter(m.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                  moodFilter === m.id
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                    : 'bg-zinc-100 dark:bg-white/[0.04] text-zinc-600 dark:text-zinc-400'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="pt-1 space-y-2 max-h-[460px] overflow-y-auto pr-0.5">
            {filteredEntries.length === 0 ? (
              <div className="py-10 text-center text-xs text-zinc-400 dark:text-zinc-500">
                <BookText className="w-6 h-6 mx-auto mb-2 opacity-50" />
                {sortedEntries.length === 0
                  ? 'Henüz günlük kaydı yok.'
                  : 'Aramaya uygun kayıt bulunamadı.'}
              </div>
            ) : (
              filteredEntries.map((entry) => {
                const moodMeta =
                  MOOD_OPTIONS.find((m) => m.id === entry.mood) || MOOD_OPTIONS[2];
                const MoodIcon = moodMeta.icon;
                const active = selectedId === entry.id;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => selectEntry(entry)}
                    className={`w-full text-left rounded-xl border p-3 transition-all ${
                      active
                        ? 'border-indigo-500/60 bg-indigo-50/70 dark:bg-indigo-500/[0.1]'
                        : 'border-zinc-200/70 dark:border-white/[0.06] bg-zinc-50/40 dark:bg-white/[0.015] hover:border-zinc-300 dark:hover:border-white/[0.12]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                        {formatDateLabel(entry.date)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                        <MoodIcon className="w-3 h-3" />
                        {moodMeta.label}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 mt-1 truncate">
                      {entry.title || 'Başlıksız Kayıt'}
                    </p>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2">
                      {entry.content}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Distraction-Free Editor */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-8 rounded-2xl border border-zinc-200/80 dark:border-white/[0.07] bg-white dark:bg-[#11131A] p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-200/70 dark:border-white/[0.06]">
            <div className="flex items-center gap-2.5">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                aria-label="Kayıt tarihi"
                className="px-3 py-1.5 text-xs font-medium rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0C0F] text-zinc-800 dark:text-zinc-200"
              />
              <Badge tone="neutral">
                {selectedId ? 'Kayıt Düzenleniyor' : 'Yeni Kayıt'}
              </Badge>
            </div>

            {selectedId && (
              <button
                type="button"
                onClick={() => {
                  const current = sortedEntries.find((e) => e.id === selectedId);
                  if (current) setDeleteTarget(current);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-500 hover:bg-rose-500/10 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Sil</span>
              </button>
            )}
          </div>

          {/* Mood selector */}
          <div>
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-2">
              Bugünkü Ruh Halin
            </p>
            <div className="flex flex-wrap gap-2">
              {MOOD_OPTIONS.map((option) => {
                const Icon = option.icon;
                const isActive = mood === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setMood(option.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all ${
                      isActive
                        ? option.activeClass
                        : 'border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/[0.05]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Günün başlığı..."
              className="w-full text-lg font-semibold bg-transparent text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none"
            />
          </div>

          <div>
            <textarea
              rows={11}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Bugün neler oldu, neler öğrendin, nasıl hissediyorsun?"
              className="w-full text-sm leading-relaxed bg-transparent text-zinc-700 dark:text-zinc-300 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none resize-y"
            />
          </div>

          <div className="pt-4 border-t border-zinc-200/70 dark:border-white/[0.06] flex items-center justify-between">
            <span className="text-[11px] text-zinc-400 dark:text-zinc-500 tabular-nums">
              {wordCount} kelime
            </span>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors shadow-xs"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{selectedId ? 'Güncelle' : 'Günlüğü Kaydet'}</span>
            </button>
          </div>
        </form>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteJournalEntry(deleteTarget.id);
            setSelectedId(null);
            setTitle('');
            setContent('');
            showToast('Günlük kaydı silindi.');
          }
        }}
        title="Günlük Kaydını Sil"
        description={`"${deleteTarget?.title || 'Bu'}" günlük kaydını kalıcı olarak silmek istediğinizden emin misiniz?`}
      />
    </div>
  );
}
