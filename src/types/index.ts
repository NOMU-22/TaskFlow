export type Priority = 'low' | 'medium' | 'high' | 'critical';
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'archived';
export type Recurrence = 'daily' | 'weekly' | 'monthly' | 'yearly' | null;

export interface Profile {
  id: string;
  full_name: string;
  avatar_url: string | null;
  created_at: string;
  last_login_at: string | null;
}

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string;
  due_date: string | null;
  priority: Priority;
  category: string;
  status: TaskStatus;
  tags: string[];
  color: string | null;
  attachment_url: string | null;
  is_recurring: boolean;
  recurrence: Recurrence;
  sort_order: number;
  completed_at: string | null;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Subtask {
  id: string;
  task_id: string;
  title: string;
  is_completed: boolean;
  sort_order: number;
  created_at: string;
}

export interface TaskNote {
  id: string;
  task_id: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface TaskActivity {
  id: string;
  task_id: string;
  user_id: string;
  action: string;
  detail: string | null;
  created_at: string;
}

export interface TaskWithRelations extends Task {
  subtasks?: Subtask[];
  notes?: TaskNote[];
}

export type SortOption = 'newest' | 'oldest' | 'priority' | 'alphabetical' | 'due_date';
export type FilterOption =
  | 'all'
  | 'pending'
  | 'completed'
  | 'high_priority'
  | 'today'
  | 'tomorrow'
  | 'this_week'
  | 'overdue'
  | 'archived';

export const PRIORITY_COLORS: Record<Priority, string> = {
  low: 'emerald',
  medium: 'sky',
  high: 'amber',
  critical: 'rose',
};

export const CATEGORIES = [
  'College',
  'Personal',
  'Office',
  'Shopping',
  'Health',
  'Finance',
  'Other',
] as const;
