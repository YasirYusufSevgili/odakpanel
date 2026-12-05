export interface UserAccount {
  id: string;
  fullName: string;
  username: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
}

export interface SafeUser {
  id: string;
  fullName: string;
  username: string;
  createdAt: string;
}

export type ProjectStatus = 'planlaniyor' | 'devam_ediyor' | 'tamamlandi';

export interface Project {
  id: string;
  title: string;
  description: string;
  status: ProjectStatus;
  progress: number;
  tags: string[];
  liveUrl?: string;
  githubUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export type IdeaPriority = 'dusuk' | 'orta' | 'yuksek';
export type IdeaDifficulty = 'kolay' | 'orta' | 'zor';

export interface ProjectIdea {
  id: string;
  title: string;
  description: string;
  priority: IdeaPriority;
  difficulty: IdeaDifficulty;
  tags: string[];
  createdAt: string;
}

export interface Dream {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  targetDate?: string;
  achieved: boolean;
  achievedAt?: string;
  createdAt: string;
}

export type LearningStatus = 'baslanmadi' | 'ogreniliyor' | 'tamamlandi';

export interface LearningItem {
  id: string;
  title: string;
  category: string;
  status: LearningStatus;
  resourceUrl?: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type JournalMood = 'harika' | 'iyi' | 'normal' | 'yorgun' | 'odaklanmis';

export interface JournalEntry {
  id: string;
  date: string;
  title: string;
  content: string;
  mood: JournalMood;
  createdAt: string;
  updatedAt: string;
}

export interface DailyFocus {
  text: string;
  completed: boolean;
  updatedAt: string;
}

export interface UserData {
  dailyFocus: DailyFocus;
  projects: Project[];
  ideas: ProjectIdea[];
  dreams: Dream[];
  learning: LearningItem[];
  journal: JournalEntry[];
}

export type ModuleId =
  | 'overview'
  | 'projects'
  | 'ideas'
  | 'dreams'
  | 'learning'
  | 'journal';
