import { clsx, type ClassValue } from 'clsx';
import { format, isToday, isTomorrow, isPast, parseISO, differenceInCalendarDays } from 'date-fns';
import type { Priority } from '../types';

export const PRIORITY_ORDER: Record<Priority, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDate(date: string | null, fmt = 'MMM d, yyyy'): string {
  if (!date) return '';
  try {
    return format(parseISO(date), fmt);
  } catch {
    return '';
  }
}

export function relativeDueLabel(date: string | null): string {
  if (!date) return '';
  const d = parseISO(date);
  if (isToday(d)) return 'Today';
  if (isTomorrow(d)) return 'Tomorrow';
  const days = differenceInCalendarDays(d, new Date());
  if (days < 0) return `${Math.abs(days)}d overdue`;
  if (days <= 7) return `In ${days}d`;
  return format(d, 'MMM d');
}

export function isOverdue(task: { due_date: string | null; status: string }): boolean {
  if (!task.due_date || task.status === 'completed' || task.status === 'archived') return false;
  try {
    return isPast(parseISO(task.due_date)) && !isToday(parseISO(task.due_date));
  } catch {
    return false;
  }
}

export function isDueToday(task: { due_date: string | null }): boolean {
  if (!task.due_date) return false;
  try {
    return isToday(parseISO(task.due_date));
  } catch {
    return false;
  }
}

export function isDueTomorrow(task: { due_date: string | null }): boolean {
  if (!task.due_date) return false;
  try {
    return isTomorrow(parseISO(task.due_date));
  } catch {
    return false;
  }
}

export function isDueThisWeek(task: { due_date: string | null }): boolean {
  if (!task.due_date) return false;
  try {
    const days = differenceInCalendarDays(parseISO(task.due_date), new Date());
    return days >= 0 && days <= 7;
  } catch {
    return false;
  }
}

export function productivityScore(stats: {
  total: number;
  completed: number;
  overdue: number;
}): number {
  if (stats.total === 0) return 0;
  const completionRate = stats.completed / stats.total;
  const overduePenalty = stats.total > 0 ? (stats.overdue / stats.total) * 0.5 : 0;
  return Math.round(Math.max(0, (completionRate - overduePenalty)) * 100);
}

export function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function toCSV(tasks: Array<Record<string, unknown>>, headers: string[]): string {
  const escape = (v: unknown) => {
    const s = v == null ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows = tasks.map((t) => headers.map((h) => escape(t[h])).join(','));
  return [headers.join(','), ...rows].join('\n');
}
