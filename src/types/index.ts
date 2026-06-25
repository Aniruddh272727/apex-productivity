export interface User {
  id: string;
  email: string;
  displayName: string;
  photoURL?: string;
  xp: number;
  level: number;
  streak: number;
  lastActiveDate: string;
  createdAt: string;
  settings: UserSettings;
  stats: UserStats;
  onboarded?: boolean;
  levelResetCompleted?: boolean;
}

export interface UserSettings {
  theme: "dark" | "light" | "system";
  focusDuration: number;
  breakDuration: number;
  dailyGoalHours: number;
  notifications: boolean;
  soundEnabled: boolean;
}

export interface UserStats {
  totalFocusMinutes: number;
  tasksCompleted: number;
  habitsCompleted: number;
  longestStreak: number;
  currentStreak: number;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: "urgent" | "high" | "medium" | "low";
  dueDate?: string;
  dueTime?: string;
  projectId?: string;
  goalId?: string;
  tags: string[];
  estimatedMinutes?: number;
  actualMinutes?: number;
  subtasks: Subtask[];
  recurrence?: Recurrence;
  xpReward: number;
  createdAt: string;
  completedAt?: string;
  order: number;
  energyLevel: "high" | "medium" | "low";
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Recurrence {
  type: "daily" | "weekly" | "monthly" | "custom";
  interval: number;
  daysOfWeek?: number[];
  endDate?: string;
}

export interface Habit {
  id: string;
  userId: string;
  title: string;
  description?: string;
  icon: string;
  color: string;
  frequency: "daily" | "weekly" | "custom";
  targetDays: number[];
  completedDates: string[];
  streak: number;
  longestStreak: number;
  category: string;
  reminderTime?: string;
  xpReward: number;
  createdAt: string;
  order: number;
}

export interface Goal {
  id: string;
  userId: string;
  title: string;
  description?: string;
  category: "career" | "health" | "learning" | "finance" | "relationships" | "creativity" | "mindfulness" | "other";
  targetDate: string;
  progress: number;
  milestones: Milestone[];
  relatedTaskIds: string[];
  relatedHabitIds: string[];
  status: "active" | "completed" | "paused" | "archived";
  xpReward: number;
  createdAt: string;
  completedAt?: string;
  color: string;
  icon: string;
}

export interface Milestone {
  id: string;
  title: string;
  completed: boolean;
  completedAt?: string;
  dueDate?: string;
}

export interface Project {
  id: string;
  userId: string;
  title: string;
  description?: string;
  color: string;
  icon: string;
  taskIds: string[];
  goalId?: string;
  status: "active" | "completed" | "archived";
  createdAt: string;
}

export interface FocusSession {
  id: string;
  userId: string;
  taskId?: string;
  projectId?: string;
  duration: number;
  type: "focus" | "break";
  startedAt: string;
  completedAt?: string;
  interrupted: boolean;
  notes?: string;
  mood?: 1 | 2 | 3 | 4 | 5;
  energyLevel?: 1 | 2 | 3 | 4 | 5;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  rarity: "common" | "rare" | "epic" | "legendary";
  category: string;
  unlockedAt?: string;
  condition: string;
}

export interface DailyReview {
  id: string;
  userId: string;
  date: string;
  mood: 1 | 2 | 3 | 4 | 5;
  energy: 1 | 2 | 3 | 4 | 5;
  wins: string[];
  challenges: string[];
  tomorrow: string[];
  gratitude: string[];
  focusMinutes: number;
  tasksCompleted: number;
  habitsCompleted: number;
  notes?: string;
}

export type NavigationTab = "dashboard" | "tasks" | "habits" | "goals" | "analytics" | "coach" | "settings";

export interface NavItem {
  id: NavigationTab;
  label: string;
  icon: string;
}
