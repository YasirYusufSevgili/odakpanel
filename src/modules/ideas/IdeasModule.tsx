import { useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Lightbulb,
  Pencil,
  Plus,
  Rocket,
  Trash2,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import type {
  IdeaDifficulty,
  IdeaPriority,
  ModuleId,
  ProjectIdea,
} from '../../types';

const PRIORITY_META: Record<
  IdeaPriority,
  { label: string; tone: 'neutral' | 'amber' | 'rose' }
> = {
  dusuk: { label: 'Düşük Öncelik', tone: 'neutral' },
  orta: { label: 'Orta Öncelik', tone: 'amber' },
  yuksek: { label: 'Yüksek Öncelik', tone: 'rose' },
};

const DIFFICULTY_LABELS: Record<IdeaDifficulty, string> = {
  kolay: 'Kolay Zorluk',
  orta: 'Orta Zorluk',
  zor: 'Yüksek Zorluk',
};

export function IdeasModule({
  onNavigate,
}: {
  onNavigate: (module: ModuleId) => void;
}) {
  const { data, addIdea, updateIdea, deleteIdea, convertIdeaToProject } =
    useData();
  const { showToast } = useToast();

  // Quick add bar state
  const [quickTitle, setQuickTitle] = useState('');
  const [quickPriority, setQuickPriority] = useState<IdeaPriority>('orta');
  const [quickDifficulty, setQuickDifficulty] = useState<IdeaDifficulty>('orta');

  const [priorityFilter, setPriorityFilter] = useState<'all' | IdeaPriority>(
    'all'
  );

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProjectIdea | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProjectIdea | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<IdeaPriority>('orta');
  const [difficulty, setDifficulty] = useState<IdeaDifficulty>('orta');
  const [tagsText, setTagsText] = useState('');

  const handleQuickAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    addIdea({
      title: quickTitle.trim(),
      description: '',
      priority: quickPriority,
      difficulty: quickDifficulty,
      tags: [],
    });
    setQuickTitle('');
    showToast('Fikir havuzuna eklendi.');
  };

  const openEditModal = (idea: ProjectIdea) => {
    setEditing(idea);
    setTitle(idea.title);
    setDescription(idea.description);
    setPriority(idea.priority);
    setDifficulty(idea.difficulty);
    setTagsText(idea.tags.join(', '));
    setModalOpen(true);
  };

  const openCreateModal = () => {
    setEditing(null);
    setTitle('');
    setDescription('');
    setPriority('orta');
    setDifficulty('orta');
    setTagsText('');
    setModalOpen(true);
  };

  const handleModalSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Lütfen bir fikir başlığı girin.', 'error');
      return;
    }

    const tags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      title: title.trim(),
      description: description.trim(),
      priority,
      difficulty,
      tags,
    };

    if (editing) {
      updateIdea(editing.id, payload);
      showToast('Fikir güncellendi.');
    } else {
      addIdea(payload);
      showToast('Yeni fikir eklendi.');
    }
    setModalOpen(false);
  };

  const handleConvert = (idea: ProjectIdea) => {
    const project = convertIdeaToProject(idea.id);
    if (project) {
      showToast(`"${project.title}" Projelerim sekmesine taşındı!`, 'success', {
        label: 'Projelere Git',
        onClick: () => onNavigate('projects'),
      });
    }
  };

  const filteredIdeas = data.ideas.filter((idea) =>
    priorityFilter === 'all' ? true : idea.priority === priorityFilter
  );

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Proje Fikirleri
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Aklına gelen fikirleri hızla not al, hazır olduğunda tek tıkla projeye dönüştür
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#11131A] hover:bg-zinc-50 dark:hover:bg-white/[0.05] text-zinc-800 dark:text-zinc-100 text-xs font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Detaylı Fikir Ekle</span>
        </button>
      </div>

      {/* Quick Add Bar */}
      <form
        onSubmit={handleQuickAdd}
        className="rounded-2xl border border-zinc-200/80 dark:border-white/[0.07] bg-white dark:bg-[#11131A] p-3 flex flex-col lg:flex-row gap-2.5"
      >
        <input
          type="text"
          value={quickTitle}
          onChange={(e) => setQuickTitle(e.target.value)}
          placeholder="Hızlı fikir notu yaz (örn. Kitap takas platformu)..."
          className="flex-1 px-3 py-2 text-sm rounded-xl border border-zinc-200/80 dark:border-white/[0.07] bg-zinc-50/70 dark:bg-[#0B0C0F] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/35"
        />
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
          <select
            value={quickPriority}
            onChange={(e) => setQuickPriority(e.target.value as IdeaPriority)}
            aria-label="Öncelik seç"
            className="px-3 py-2 text-xs rounded-xl border border-zinc-200/80 dark:border-white/[0.07] bg-zinc-50/70 dark:bg-[#0B0C0F] text-zinc-700 dark:text-zinc-200"
          >
            <option value="yuksek">Yüksek Öncelik</option>
            <option value="orta">Orta Öncelik</option>
            <option value="dusuk">Düşük Öncelik</option>
          </select>
          <select
            value={quickDifficulty}
            onChange={(e) => setQuickDifficulty(e.target.value as IdeaDifficulty)}
            aria-label="Zorluk seç"
            className="px-3 py-2 text-xs rounded-xl border border-zinc-200/80 dark:border-white/[0.07] bg-zinc-50/70 dark:bg-[#0B0C0F] text-zinc-700 dark:text-zinc-200"
          >
            <option value="kolay">Kolay</option>
            <option value="orta">Orta</option>
            <option value="zor">Zor</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Hızlı Ekle</span>
          </button>
        </div>
      </form>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {[
          { id: 'all', label: 'Tümü' },
          { id: 'yuksek', label: 'Yüksek Öncelik' },
          { id: 'orta', label: 'Orta Öncelik' },
          { id: 'dusuk', label: 'Düşük Öncelik' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setPriorityFilter(item.id as 'all' | IdeaPriority)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              priorityFilter === item.id
                ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                : 'bg-white dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.07] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.08]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Ideas Grid */}
      {filteredIdeas.length === 0 ? (
        <EmptyState
          icon={Lightbulb}
          title={
            data.ideas.length === 0
              ? 'Fikir havuzun henüz boş'
              : 'Bu öncelikte fikir bulunamadı'
          }
          description="Yukarıdaki hızlı ekleme çubuğunu kullanarak aklına gelen ilk fikri hemen kaydedebilirsin."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredIdeas.map((idea) => {
            const pMeta = PRIORITY_META[idea.priority];
            return (
              <div
                key={idea.id}
                className="group rounded-2xl border border-zinc-200/80 dark:border-white/[0.07] bg-white dark:bg-[#11131A] p-5 flex flex-col justify-between hover:border-zinc-300 dark:hover:border-white/[0.15] transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone={pMeta.tone}>{pMeta.label}</Badge>
                      <Badge tone="neutral">
                        {DIFFICULTY_LABELS[idea.difficulty]}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(idea)}
                        aria-label="Fikri düzenle"
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 dark:hover:text-zinc-200 dark:hover:bg-white/[0.06]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(idea)}
                        aria-label="Fikri sil"
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mt-3">
                    {idea.title}
                  </h3>
                  {idea.description && (
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 leading-relaxed">
                      {idea.description}
                    </p>
                  )}

                  {idea.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {idea.tags.map((tag) => (
                        <Badge key={tag} tone="indigo">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-zinc-200/70 dark:border-white/[0.06] flex items-center justify-between">
                  <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
                    Başlamak için hazır mı?
                  </span>
                  <button
                    type="button"
                    onClick={() => handleConvert(idea)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-500/25 text-xs font-medium transition-colors"
                  >
                    <Rocket className="w-3.5 h-3.5" />
                    <span>Projeye Dönüştür</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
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
        title={editing ? 'Fikri Düzenle' : 'Detaylı Fikir Ekle'}
      >
        <form onSubmit={handleModalSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Fikir Başlığı
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Fikrin adı..."
              className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0F14] text-zinc-900 dark:text-zinc-100"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Açıklama / Detaylar
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Bu fikir hangi problemi çözüyor?"
              className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0F14] text-zinc-900 dark:text-zinc-100 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Öncelik
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as IdeaPriority)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0F14] text-zinc-900 dark:text-zinc-100"
              >
                <option value="yuksek">Yüksek</option>
                <option value="orta">Orta</option>
                <option value="dusuk">Düşük</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Tahmini Zorluk
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as IdeaDifficulty)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0F14] text-zinc-900 dark:text-zinc-100"
              >
                <option value="kolay">Kolay</option>
                <option value="orta">Orta</option>
                <option value="zor">Zor</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Etiketler (virgülle ayırın)
            </label>
            <input
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="örn. Yapay Zeka, Mobil, Kişisel"
              className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0F14] text-zinc-900 dark:text-zinc-100"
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
            deleteIdea(deleteTarget.id);
            showToast('Fikir silindi.');
          }
        }}
        title="Fikri Sil"
        description={`"${deleteTarget?.title}" fikrini silmek istediğinizden emin misiniz?`}
      />
    </div>
  );
}
