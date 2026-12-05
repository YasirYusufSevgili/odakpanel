import { useState, type FormEvent } from 'react';
import {
  Calendar,
  CheckCircle2,
  Compass,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import type { Dream } from '../../types';

type DreamFilter = 'all' | 'pending' | 'achieved';

function formatTargetDate(dateStr?: string): string {
  if (!dateStr) return 'Tarih belirlenmedi';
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

export function DreamsModule() {
  const { data, addDream, updateDream, deleteDream, toggleDreamAchieved } =
    useData();
  const { showToast } = useToast();

  const [filter, setFilter] = useState<DreamFilter>('all');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Dream | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Dream | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [targetDate, setTargetDate] = useState('');

  const openCreateModal = () => {
    setEditing(null);
    setTitle('');
    setDescription('');
    setImageUrl('');
    setTargetDate('');
    setModalOpen(true);
  };

  const openEditModal = (dream: Dream) => {
    setEditing(dream);
    setTitle(dream.title);
    setDescription(dream.description);
    setImageUrl(dream.imageUrl || '');
    setTargetDate(dream.targetDate || '');
    setModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Lütfen bir hayal veya hedef başlığı girin.', 'error');
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      imageUrl: imageUrl.trim() || undefined,
      targetDate: targetDate || undefined,
      achieved: editing ? editing.achieved : false,
      achievedAt: editing?.achievedAt,
    };

    if (editing) {
      updateDream(editing.id, payload);
      showToast('Hedef güncellendi.');
    } else {
      addDream(payload);
      showToast('Yeni hayal panoya eklendi!');
    }
    setModalOpen(false);
  };

  const filteredDreams = data.dreams.filter((dream) => {
    if (filter === 'pending') return !dream.achieved;
    if (filter === 'achieved') return dream.achieved;
    return true;
  });

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Hayallerim &amp; Hedeflerim
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Uzun vadeli vizyon panon: hayallerini görselleştir ve gerçekleştirdiklerini kutla
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Yeni Hayal Ekle</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5">
        {[
          { id: 'all', label: 'Tümü' },
          { id: 'pending', label: 'Devam Eden Hedefler' },
          { id: 'achieved', label: 'Gerçekleşenler' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id as DreamFilter)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filter === tab.id
                ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                : 'bg-white dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.07] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.08]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Vision Board Cards */}
      {filteredDreams.length === 0 ? (
        <EmptyState
          icon={Compass}
          title={
            data.dreams.length === 0
              ? 'Vizyon panon henüz boş'
              : 'Bu kategoride hayal bulunamadı'
          }
          description="Büyük veya küçük uzun vadeli hayallerini kapak görselleriyle ekleyip kendine ilham ver."
          actionLabel={data.dreams.length === 0 ? 'İlk Hayalini Ekle' : undefined}
          onAction={data.dreams.length === 0 ? openCreateModal : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredDreams.map((dream) => {
            const showImage = dream.imageUrl && !brokenImages[dream.id];
            return (
              <div
                key={dream.id}
                className={`group rounded-2xl border overflow-hidden flex flex-col justify-between transition-all bg-white dark:bg-[#11131A] ${
                  dream.achieved
                    ? 'border-emerald-300/80 dark:border-emerald-500/30'
                    : 'border-zinc-200/80 dark:border-white/[0.07] hover:border-zinc-300 dark:hover:border-white/[0.15]'
                }`}
              >
                <div>
                  {/* Cover */}
                  <div className="relative h-40 w-full overflow-hidden bg-gradient-to-br from-indigo-500/20 via-violet-500/15 to-sky-500/20 dark:from-indigo-500/25 dark:via-violet-600/20 dark:to-slate-900">
                    {showImage ? (
                      <img
                        src={dream.imageUrl}
                        alt={dream.title}
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [dream.id]: true }))
                        }
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Sparkles className="w-8 h-8 text-indigo-400/60" />
                      </div>
                    )}

                    <div className="absolute top-3 left-3">
                      {dream.achieved ? (
                        <Badge tone="emerald">Gerçekleşti!</Badge>
                      ) : (
                        <Badge tone="neutral" className="backdrop-blur-md">
                          Hedef
                        </Badge>
                      )}
                    </div>

                    <div className="absolute top-2.5 right-2.5 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(dream)}
                        aria-label="Hayali düzenle"
                        className="p-1.5 rounded-lg bg-black/45 hover:bg-black/65 text-white backdrop-blur-xs transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(dream)}
                        aria-label="Hayali sil"
                        className="p-1.5 rounded-lg bg-black/45 hover:bg-rose-600 text-white backdrop-blur-xs transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="p-5 pb-3">
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {dream.title}
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 leading-relaxed line-clamp-3">
                      {dream.description || 'Motivasyon notu eklenmemiş.'}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-zinc-200/70 dark:border-white/[0.06] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{formatTargetDate(dream.targetDate)}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      toggleDreamAchieved(dream.id);
                      if (!dream.achieved) {
                        showToast('Tebrikler! Hayalin gerçekleşti olarak işaretlendi.');
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                      dream.achieved
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25'
                        : 'bg-zinc-100 dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-200 hover:bg-emerald-500/15 hover:text-emerald-600 dark:hover:text-emerald-300'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{dream.achieved ? 'Gerçekleşti!' : 'Gerçekleşti İşaretle'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Hayali Düzenle' : 'Yeni Hayal / Hedef Ekle'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Hayal / Hedef Başlığı
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="örn. Kendi stüdyomu kurmak"
              className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0F14] text-zinc-900 dark:text-zinc-100"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Motivasyon Notu
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Bu hedef senin için neden önemli?"
              className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0F14] text-zinc-900 dark:text-zinc-100 resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Kapak Görseli URL (İsteğe Bağlı)
              </label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0F14] text-zinc-900 dark:text-zinc-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Hedef Tarih (İsteğe Bağlı)
              </label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0F14] text-zinc-900 dark:text-zinc-100"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-white/[0.08] text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium"
            >
              Kaydet
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteDream(deleteTarget.id);
            showToast('Hayal panodan kaldırıldı.');
          }
        }}
        title="Hayali Sil"
        description={`"${deleteTarget?.title}" kaydını silmek istediğinizden emin misiniz?`}
      />
    </div>
  );
}
