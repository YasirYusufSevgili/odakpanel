import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { createEmptyUserData } from '../data/seedData';
import { loadUserData, saveUserData } from '../services/storage';
import type {
  DailyFocus,
  Dream,
  JournalEntry,
  LearningItem,
  Project,
  ProjectIdea,
  UserData,
} from '../types';
import { generateId } from '../utils/crypto';
import { useAuth } from './AuthContext';

interface DataContextValue {
  data: UserData;
  updateDailyFocus: (patch: Partial<DailyFocus>) => void;
  addProject: (input: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => Project;
  updateProject: (id: string, patch: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  addIdea: (input: Omit<ProjectIdea, 'id' | 'createdAt'>) => ProjectIdea;
  updateIdea: (id: string, patch: Partial<ProjectIdea>) => void;
  deleteIdea: (id: string) => void;
  convertIdeaToProject: (ideaId: string) => Project | null;
  addDream: (input: Omit<Dream, 'id' | 'createdAt'>) => Dream;
  updateDream: (id: string, patch: Partial<Dream>) => void;
  deleteDream: (id: string) => void;
  toggleDreamAchieved: (id: string) => void;
  addLearningItem: (input: Omit<LearningItem, 'id' | 'createdAt' | 'updatedAt'>) => LearningItem;
  updateLearningItem: (id: string, patch: Partial<LearningItem>) => void;
  deleteLearningItem: (id: string) => void;
  addJournalEntry: (input: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>) => JournalEntry;
  updateJournalEntry: (id: string, patch: Partial<JournalEntry>) => void;
  deleteJournalEntry: (id: string) => void;
  importData: (newData: UserData) => void;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [data, setData] = useState<UserData>(() => createEmptyUserData());

  useEffect(() => {
    if (!user) {
      setData(createEmptyUserData());
      return;
    }
    setData(loadUserData(user.id));
  }, [user]);

  const commit = useCallback(
    (updater: (prev: UserData) => UserData) => {
      setData((prev) => {
        const next = updater(prev);
        if (user) {
          saveUserData(user.id, next);
        }
        return next;
      });
    },
    [user]
  );

  const updateDailyFocus = useCallback(
    (patch: Partial<DailyFocus>) => {
      commit((prev) => ({
        ...prev,
        dailyFocus: {
          ...prev.dailyFocus,
          ...patch,
          updatedAt: new Date().toISOString(),
        },
      }));
    },
    [commit]
  );

  const addProject = useCallback(
    (input: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Project => {
      const now = new Date().toISOString();
      const project: Project = {
        ...input,
        id: generateId(),
        createdAt: now,
        updatedAt: now,
      };
      commit((prev) => ({
        ...prev,
        projects: [project, ...prev.projects],
      }));
      return project;
    },
    [commit]
  );

  const updateProject = useCallback(
    (id: string, patch: Partial<Project>) => {
      commit((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p
        ),
      }));
    },
    [commit]
  );

  const deleteProject = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        projects: prev.projects.filter((p) => p.id !== id),
      }));
    },
    [commit]
  );

  const addIdea = useCallback(
    (input: Omit<ProjectIdea, 'id' | 'createdAt'>): ProjectIdea => {
      const idea: ProjectIdea = {
        ...input,
        id: generateId(),
        createdAt: new Date().toISOString(),
      };
      commit((prev) => ({
        ...prev,
        ideas: [idea, ...prev.ideas],
      }));
      return idea;
    },
    [commit]
  );

  const updateIdea = useCallback(
    (id: string, patch: Partial<ProjectIdea>) => {
      commit((prev) => ({
        ...prev,
        ideas: prev.ideas.map((item) => (item.id === id ? { ...item, ...patch } : item)),
      }));
    },
    [commit]
  );

  const deleteIdea = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        ideas: prev.ideas.filter((item) => item.id !== id),
      }));
    },
    [commit]
  );

  const convertIdeaToProject = useCallback(
    (ideaId: string): Project | null => {
      const idea = data.ideas.find((i) => i.id === ideaId);
      if (!idea) return null;
      const now = new Date().toISOString();
      const newProject: Project = {
        id: generateId(),
        title: idea.title,
        description: idea.description || 'Fikir havuzundan projeye dönüştürüldü.',
        status: 'planlaniyor',
        progress: 0,
        tags: idea.tags.length > 0 ? idea.tags : ['Kişisel'],
        createdAt: now,
        updatedAt: now,
      };
      commit((prev) => ({
        ...prev,
        ideas: prev.ideas.filter((i) => i.id !== ideaId),
        projects: [newProject, ...prev.projects],
      }));
      return newProject;
    },
    [commit, data.ideas]
  );

  const addDream = useCallback(
    (input: Omit<Dream, 'id' | 'createdAt'>): Dream => {
      const dream: Dream = {
        ...input,
        id: generateId(),
        createdAt: new Date().toISOString(),
      };
      commit((prev) => ({
        ...prev,
        dreams: [dream, ...prev.dreams],
      }));
      return dream;
    },
    [commit]
  );

  const updateDream = useCallback(
    (id: string, patch: Partial<Dream>) => {
      commit((prev) => ({
        ...prev,
        dreams: prev.dreams.map((d) => (d.id === id ? { ...d, ...patch } : d)),
      }));
    },
    [commit]
  );

  const deleteDream = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        dreams: prev.dreams.filter((d) => d.id !== id),
      }));
    },
    [commit]
  );

  const toggleDreamAchieved = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        dreams: prev.dreams.map((d) =>
          d.id === id
            ? {
                ...d,
                achieved: !d.achieved,
                achievedAt: !d.achieved ? new Date().toISOString() : undefined,
              }
            : d
        ),
      }));
    },
    [commit]
  );

  const addLearningItem = useCallback(
    (input: Omit<LearningItem, 'id' | 'createdAt' | 'updatedAt'>): LearningItem => {
      const now = new Date().toISOString();
      const item: LearningItem = {
        ...input,
        id: generateId(),
        createdAt: now,
        updatedAt: now,
      };
      commit((prev) => ({
        ...prev,
        learning: [item, ...prev.learning],
      }));
      return item;
    },
    [commit]
  );

  const updateLearningItem = useCallback(
    (id: string, patch: Partial<LearningItem>) => {
      commit((prev) => ({
        ...prev,
        learning: prev.learning.map((item) =>
          item.id === id ? { ...item, ...patch, updatedAt: new Date().toISOString() } : item
        ),
      }));
    },
    [commit]
  );

  const deleteLearningItem = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        learning: prev.learning.filter((item) => item.id !== id),
      }));
    },
    [commit]
  );

  const addJournalEntry = useCallback(
    (input: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>): JournalEntry => {
      const now = new Date().toISOString();
      const entry: JournalEntry = {
        ...input,
        id: generateId(),
        createdAt: now,
        updatedAt: now,
      };
      commit((prev) => ({
        ...prev,
        journal: [entry, ...prev.journal],
      }));
      return entry;
    },
    [commit]
  );

  const updateJournalEntry = useCallback(
    (id: string, patch: Partial<JournalEntry>) => {
      commit((prev) => ({
        ...prev,
        journal: prev.journal.map((entry) =>
          entry.id === id ? { ...entry, ...patch, updatedAt: new Date().toISOString() } : entry
        ),
      }));
    },
    [commit]
  );

  const deleteJournalEntry = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        journal: prev.journal.filter((entry) => entry.id !== id),
      }));
    },
    [commit]
  );

  const importData = useCallback(
    (newData: UserData) => {
      commit(() => newData);
    },
    [commit]
  );

  return (
    <DataContext.Provider
      value={{
        data,
        updateDailyFocus,
        addProject,
        updateProject,
        deleteProject,
        addIdea,
        updateIdea,
        deleteIdea,
        convertIdeaToProject,
        addDream,
        updateDream,
        deleteDream,
        toggleDreamAchieved,
        addLearningItem,
        updateLearningItem,
        deleteLearningItem,
        addJournalEntry,
        updateJournalEntry,
        deleteJournalEntry,
        importData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
