import { useState, type FormEvent } from 'react';
import {
  ExternalLink,
  FolderKanban,
  Github,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import type { Project, ProjectStatus } from '../../types';

type FilterTab = 'all' | 'active' | 'planlaniyor' | 'tamamlandi';

const STATUS_META: Record<
  ProjectStatus,
  { label: string; tone: 'amber' | 'indigo' | 'emerald' }
> = {
  planlaniyor: { label: 'Planlanıyor', tone: 'amber' },
  devam_ediyor: { label: 'Devam Ediyor', tone: 'indigo' },
  tamamlandi: { label: 'Tamamlandı', tone: 'emerald' },
};

const PRESET_TAGS = ['Yazılım', 'Tasarım', 'Kişisel', 'İş', 'Eğitim'];

export function ProjectsModule() {
  const { data, addProject, updateProject, deleteProject } = useData();
  const { showToast } = useToast();

  const [filter, setFilter] = useState<FilterTab>('all');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('planlaniyor');
  const [progress, setProgress] = useState(0);
  const [tags, setTags] = useState<string[]>(['Yazılım']);
  const [customTag, setCustomTag] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');

  const openCreateModal = () => {
    setEditing(null);
    setTitle('');
    setDescription('');
    setStatus('planlaniyor');
    setProgress(0);
    setTags(['Yazılım']);
    setCustomTag('');
    setLiveUrl('');
    setGithubUrl('');
    setModalOpen(true);
  };

  const openEditModal = (project: Project) => {
    setEditing(project);
    setTitle(project.title);
    setDescription(project.description);
    setStatus(project.status);
    setProgress(project.progress);
    setTags(project.tags);
    setCustomTag('');
    setLiveUrl(project.liveUrl || '');
    setGithubUrl(project.githubUrl || '');
    setModalOpen(true);
  };

  const handleStatusChange = (nextStatus: ProjectStatus) => {
    setStatus(nextStatus);
    if (nextStatus === 'tamamlandi') {
      setProgress(100);
    } else if (nextStatus === 'devam_ediyor' && progress === 100) {
      setProgress(50);
    } else if (nextStatus === 'planlaniyor' && progress === 100) {
      setProgress(0);
    }
  };

  const toggleTag = (tag: string) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const addCustomTag = () => {
    const clean = customTag.trim();
    if (!clean) return;
    if (!tags.includes(clean)) {
      setTags((prev) => [...prev, clean]);
    }
    setCustomTag('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Lütfen bir proje başlığı girin.', 'error');
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      status,
      progress: status === 'tamamlandi' ? 100 : progress,
      tags,
      liveUrl: liveUrl.trim() || undefined,
      githubUrl: githubUrl.trim() || undefined,
    };

    if (editing) {
      updateProject(editing.id, payload);
      showToast('Proje güncellendi.');
    } else {
      addProject(payload);
      showToast('Yeni proje oluşturuldu.');
    }
    setModalOpen(false);
  };

  const filteredProjects = data.projects.filter((project) => {
    if (filter === 'active' && project.status === 'tamamlandi') return false;
    if (filter === 'planlaniyor' && project.status !== 'planlaniyor') return false;
    if (filter === 'tamamlandi' && project.status !== 'tamamlandi') return false;

    if (search.trim()) {
      const q = search.toLowerCase();
      const matchesTitle = project.title.toLowerCase().includes(q);
      const matchesDesc = project.description.toLowerCase().includes(q);
      const matchesTag = project.tags.some((t) => t.toLowerCase().includes(q));
      return matchesTitle || matchesDesc || matchesTag;
    }
    return true;
  });

  const filterButtons: { id: FilterTab; label: string }[] = [
    { id: 'all', label: 'Tümü' },
    { id: 'active', label: 'Devam Edenler' },
    { id: 'planlaniyor', label: 'Planlanıyor' },
    { id: 'tamamlandi', label: 'Tamamlananlar' },
  ];

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Projelerim
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Aktif ve tamamlanan tüm projelerini ilerleme yüzdesiyle takip et
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Yeni Proje</span>
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {filterButtons.map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilter(btn.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filter === btn.id
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                  : 'bg-white dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.07] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.08]'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 md:w-56">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Proje veya etiket ara..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#11131A] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>
          <div className="inline-flex rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#11131A] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Kart görünümü"
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'grid'
                  ? 'bg-zinc-100 dark:bg-white/[0.1] text-zinc-900 dark:text-white'
                  : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="Liste görünümü"
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'list'
                  ? 'bg-zinc-100 dark:bg-white/[0.1] text-zinc-900 dark:text-white'
                  : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200'
              }`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      {filteredProjects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title={
            data.projects.length === 0
              ? 'Henüz proje eklemediniz'
              : 'Filtreye uygun proje bulunamadı'
          }
          description={
            data.projects.length === 0
              ? 'Üzerinde çalıştığınız veya planladığınız projeleri ekleyerek ilerlemenizi takip edin.'
              : 'Arama kriterlerinizi değiştirerek veya filtreyi sıfırlayarak tekrar deneyebilirsiniz.'
          }
          actionLabel={data.projects.length === 0 ? 'İlk Projeyi Oluştur' : undefined}
          onAction={data.projects.length === 0 ? openCreateModal : undefined}
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredProjects.map((project) => {
            const meta = STATUS_META[project.status];
            return (
              <div
                key={project.id}
                className="group rounded-2xl border border-zinc-200/80 dark:border-white/[0.07] bg-white dark:bg-[#11131A] p-5 flex flex-col justify-between hover:border-zinc-300 dark:hover:border-white/[0.15] transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                    <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => openEditModal(project)}
                        aria-label="Projeyi düzenle"
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 dark:hover:text-zinc-200 dark:hover:bg-white/[0.06]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(project)}
                        aria-label="Projeyi sil"
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mt-3">
                    {project.title}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 leading-relaxed line-clamp-3">
                    {project.description || 'Açıklama eklenmemiş.'}
                  </p>

                  {project.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3.5">
                      {project.tags.map((tag) => (
                        <Badge key={tag} tone="neutral">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-zinc-200/70 dark:border-white/[0.06]">
                  <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400 mb-1.5">
                    <span>İlerleme</span>
                    <span className="font-semibold text-zinc-700 dark:text-zinc-200 tabular-nums">
                      %{project.progress}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-zinc-200 dark:bg-white/[0.08] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        project.status === 'tamamlandi'
                          ? 'bg-emerald-500'
                          : 'bg-indigo-500'
                      }`}
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>

                  {(project.liveUrl || project.githubUrl) && (
                    <div className="mt-3.5 flex items-center gap-2">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-white/[0.08] text-[11px] font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.06]"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>Canlı</span>
                        </a>
                      )}
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-white/[0.08] text-[11px] font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.06]"
                        >
                          <Github className="w-3 h-3" />
                          <span>GitHub</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-zinc-200/80 dark:border-white/[0.07] bg-white dark:bg-[#11131A] divide-y divide-zinc-200/70 dark:divide-white/[0.06] overflow-hidden">
          {filteredProjects.map((project) => {
            const meta = STATUS_META[project.status];
            return (
              <div
                key={project.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-zinc-50/70 dark:hover:bg-white/[0.02] transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {project.title}
                    </h3>
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                    {project.tags.map((tag) => (
                      <Badge key={tag} tone="neutral">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-1">
                    {project.description}
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="w-28">
                    <div className="flex justify-between text-[11px] text-zinc-500 mb-1">
                      <span>İlerleme</span>
                      <span className="tabular-nums font-medium">%{project.progress}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-zinc-200 dark:bg-white/[0.08] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          project.status === 'tamamlandi'
                            ? 'bg-emerald-500'
                            : 'bg-indigo-500'
                        }`}
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Canlı Link"
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="GitHub"
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                      >
                        <Github className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => openEditModal(project)}
                      aria-label="Düzenle"
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(project)}
                      aria-label="Sil"
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Projeyi Düzenle' : 'Yeni Proje Ekle'}
        subtitle="Proje detaylarını, durumunu ve bağlantılarını yönetin"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Proje Başlığı
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="örn. Kişisel Finans Takip Uygulaması"
              className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0F14] text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Kısa Açıklama
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Projenin amacı ve temel özellikleri..."
              className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0F14] text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Durum
              </label>
              <select
                value={status}
                onChange={(e) => handleStatusChange(e.target.value as ProjectStatus)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0F14] text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              >
                <option value="planlaniyor">Planlanıyor</option>
                <option value="devam_ediyor">Devam Ediyor</option>
                <option value="tamamlandi">Tamamlandı</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  İlerleme
                </label>
                <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                  %{progress}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={progress}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setProgress(val);
                  if (val === 100) setStatus('tamamlandi');
                  else if (val > 0 && status === 'tamamlandi') setStatus('devam_ediyor');
                }}
                className="w-full accent-indigo-600 mt-2"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Kategori Etiketleri
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {Array.from(new Set([...PRESET_TAGS, ...tags])).map((tag) => {
                const active = tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                      active
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomTag();
                  }
                }}
                placeholder="Özel etiket ekle..."
                className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0F14] text-zinc-900 dark:text-zinc-100"
              />
              <button
                type="button"
                onClick={addCustomTag}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-white/[0.08] hover:bg-zinc-100 dark:hover:bg-white/[0.06]"
              >
                Ekle
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Canlı Link (İsteğe Bağlı)
              </label>
              <input
                type="url"
                value={liveUrl}
                onChange={(e) => setLiveUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0F14] text-zinc-900 dark:text-zinc-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                GitHub Linki (İsteğe Bağlı)
              </label>
              <input
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0F14] text-zinc-900 dark:text-zinc-100"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-white/[0.08] text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.05]"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors"
            >
              {editing ? 'Değişiklikleri Kaydet' : 'Projeyi Kaydet'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteProject(deleteTarget.id);
            showToast('Proje silindi.');
          }
        }}
        title="Projeyi Sil"
        description={`"${deleteTarget?.title}" projesini kalıcı olarak silmek istediğinizden emin misiniz?`}
      />
    </div>
  );
}
