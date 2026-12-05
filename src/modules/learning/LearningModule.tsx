import { useState, type FormEvent } from 'react';
import {
  BookOpen,
  ExternalLink,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import type { LearningItem, LearningStatus } from '../../types';

const STATUS_LABELS: Record<LearningStatus, string> = {
  baslanmadi: 'Başlanmadı',
  ogreniliyor: 'Öğreniliyor',
  tamamlandi: 'Tamamlandı',
};

const STATUS_TONE: Record<LearningStatus, 'neutral' | 'indigo' | 'emerald'> = {
  baslanmadi: 'neutral',
  ogreniliyor: 'indigo',
  tamamlandi: 'emerald',
};

const CATEGORIES = ['Teknoloji', 'Kitap', 'Kurs', 'Konu', 'Dil', 'Tasarım'];

export function LearningModule() {
  const { data, addLearningItem, updateLearningItem, deleteLearningItem } =
    useData();
  const { showToast } = useToast();

  const [filter, setFilter] = useState<'all' | LearningStatus>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<LearningItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<LearningItem | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Teknoloji');
  const [status, setStatus] = useState<LearningStatus>('baslanmadi');
  const [resourceUrl, setResourceUrl] = useState('');
  const [notes, setNotes] = useState('');

  const openCreateModal = () => {
    setEditing(null);
    setTitle('');
    setCategory('Teknoloji');
    setStatus('baslanmadi');
    setResourceUrl('');
    setNotes('');
    setModalOpen(true);
  };

  const openEditModal = (item: LearningItem) => {
    setEditing(item);
    setTitle(item.title);
    setCategory(item.category);
    setStatus(item.status);
    setResourceUrl(item.resourceUrl || '');
    setNotes(item.notes);
    setModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Lütfen bir konu veya kitap adı girin.', 'error');
      return;
    }

    const payload = {
      title: title.trim(),
      category: category.trim() || 'Konu',
      status,
      resourceUrl: resourceUrl.trim() || undefined,
      notes: notes.trim(),
    };

    if (editing) {
      updateLearningItem(editing.id, payload);
      showToast('Öğrenme kaydı güncellendi.');
    } else {
      addLearningItem(payload);
      showToast('Yeni öğrenme hedefi eklendi.');
    }
    setModalOpen(false);
  };

  const completedCount = data.learning.filter(
    (l) => l.status === 'tamamlandi'
  ).length;
  const totalCount = data.learning.length;
  const completionPct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const filteredItems = data.learning.filter((item) =>
    filter === 'all' ? true : item.status === filter
  );

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Öğrenilecekler
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Teknolojiler, kitaplar, kurslar ve derinleşmek istediğin tüm konular
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Yeni Konu Ekle</span>
        </button>
      </div>

      {/* Overall Progress */}
      {totalCount > 0 && (
        <div className="rounded-2xl border border-zinc-200/80 dark:border-white/[0.07] bg-white dark:bg-[#11131A] p-4">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-medium text-zinc-700 dark:text-zinc-300">
              Genel Öğrenme İlerlemesi ({completedCount}/{totalCount} tamamlandı)
            </span>
            <span className="font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
              %{completionPct}
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-zinc-200 dark:bg-white/[0.08] overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {[
          { id: 'all', label: 'Tümü' },
          { id: 'baslanmadi', label: 'Başlanmadı' },
          { id: 'ogreniliyor', label: 'Öğreniliyor' },
          { id: 'tamamlandi', label: 'Tamamlandı' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id as 'all' | LearningStatus)}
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

      {/* List */}
      {filteredItems.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={
            data.learning.length === 0
              ? 'Öğrenme listen henüz boş'
              : 'Bu durumda kayıtlı konu bulunamadı'
          }
          description="Öğrenmek istediğin yeni bir teknoloji, kitap veya kurs ekleyerek notlarını ve kaynak linklerini sakla."
          actionLabel={data.learning.length === 0 ? 'İlk Konuyu Ekle' : undefined}
          onAction={data.learning.length === 0 ? openCreateModal : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-zinc-200/80 dark:border-white/[0.07] bg-white dark:bg-[#11131A] p-5 flex flex-col justify-between hover:border-zinc-300 dark:hover:border-white/[0.15] transition-all"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Badge tone="sky">{item.category}</Badge>
                    <Badge tone={STATUS_TONE[item.status]}>
                      {STATUS_LABELS[item.status]}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      aria-label="Konuyu düzenle"
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 dark:hover:text-zinc-200 dark:hover:bg-white/[0.06]"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      aria-label="Konuyu sil"
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mt-3">
                  {item.title}
                </h3>
                {item.notes && (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 leading-relaxed">
                    {item.notes}
                  </p>
                )}
              </div>

              <div className="mt-5 pt-3.5 border-t border-zinc-200/70 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
                <select
                  value={item.status}
                  onChange={(e) => {
                    updateLearningItem(item.id, {
                      status: e.target.value as LearningStatus,
                    });
                    showToast('Durum güncellendi.');
                  }}
                  aria-label="Öğrenme durumu"
                  className="px-2.5 py-1 text-xs rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0D0F14] text-zinc-700 dark:text-zinc-200"
                >
                  <option value="baslanmadi">Başlanmadı</option>
                  <option value="ogreniliyor">Öğreniliyor</option>
                  <option value="tamamlandi">Tamamlandı</option>
                </select>

                {item.resourceUrl && (
                  <a
                    href={item.resourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-white/[0.08] text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:bg-zinc-100 dark:hover:bg-white/[0.06]"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Kaynağa Git</span>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Konuyu Düzenle' : 'Yeni Öğrenme Konusu'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Konu / Teknoloji / Kitap Adı
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="örn. Rust Programlama Dili"
              className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0F14] text-zinc-900 dark:text-zinc-100"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Kategori
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0F14] text-zinc-900 dark:text-zinc-100"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Durum
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as LearningStatus)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0F14] text-zinc-900 dark:text-zinc-100"
              >
                <option value="baslanmadi">Başlanmadı</option>
                <option value="ogreniliyor">Öğreniliyor</option>
                <option value="tamamlandi">Tamamlandı</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Kaynak Linki (İsteğe Bağlı)
            </label>
            <input
              type="url"
              value={resourceUrl}
              onChange={(e) => setResourceUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0F14] text-zinc-900 dark:text-zinc-100"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Kısa Notlar
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Öğrenme hedeflerin, özet notlar..."
              className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0F14] text-zinc-900 dark:text-zinc-100 resize-none"
            />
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
            deleteLearningItem(deleteTarget.id);
            showToast('Öğrenme kaydı silindi.');
          }
        }}
        title="Kaydı Sil"
        description={`"${deleteTarget?.title}" kaydını silmek istediğinizden emin misiniz?`}
      />
    </div>
  );
}
