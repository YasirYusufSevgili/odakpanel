import type { ComponentType } from 'react';
import {
  BookOpen,
  BookText,
  Compass,
  FolderKanban,
  LayoutDashboard,
  Lightbulb,
  type LucideIcon,
} from 'lucide-react';
import type { ModuleId, UserData } from '../types';
import { DreamsModule } from './dreams/DreamsModule';
import { IdeasModule } from './ideas/IdeasModule';
import { JournalModule } from './journal/JournalModule';
import { LearningModule } from './learning/LearningModule';
import { OverviewModule } from './overview/OverviewModule';
import { ProjectsModule } from './projects/ProjectsModule';

export interface ModuleConfig {
  id: ModuleId;
  path: string;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  component: ComponentType<{ onNavigate: (module: ModuleId) => void }>;
  getBadgeCount?: (data: UserData) => number;
}

export const MODULES: ModuleConfig[] = [
  {
    id: 'overview',
    path: '/',
    label: 'Genel Bakış',
    shortLabel: 'Özet',
    icon: LayoutDashboard,
    component: OverviewModule,
  },
  {
    id: 'projects',
    path: '/projeler',
    label: 'Projelerim',
    shortLabel: 'Projeler',
    icon: FolderKanban,
    component: ProjectsModule,
    getBadgeCount: (data) =>
      data.projects.filter((p) => p.status !== 'tamamlandi').length,
  },
  {
    id: 'ideas',
    path: '/fikirler',
    label: 'Proje Fikirleri',
    shortLabel: 'Fikirler',
    icon: Lightbulb,
    component: IdeasModule,
    getBadgeCount: (data) => data.ideas.length,
  },
  {
    id: 'dreams',
    path: '/hayaller',
    label: 'Hayallerim',
    shortLabel: 'Hayaller',
    icon: Compass,
    component: DreamsModule,
    getBadgeCount: (data) => data.dreams.filter((d) => !d.achieved).length,
  },
  {
    id: 'learning',
    path: '/ogrenilecekler',
    label: 'Öğrenilecekler',
    shortLabel: 'Öğrenme',
    icon: BookOpen,
    component: LearningModule,
    getBadgeCount: (data) =>
      data.learning.filter((l) => l.status !== 'tamamlandi').length,
  },
  {
    id: 'journal',
    path: '/gunluk',
    label: 'Kişisel Günlük',
    shortLabel: 'Günlük',
    icon: BookText,
    component: JournalModule,
    getBadgeCount: (data) => data.journal.length,
  },
];

export function resolveModuleFromPath(pathname: string): ModuleId {
  const clean = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const match = MODULES.find((m) => m.path === clean);
  return match ? match.id : 'overview';
}
