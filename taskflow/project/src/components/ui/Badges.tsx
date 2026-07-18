import { cn } from '../../lib/utils';
import type { Priority, TaskStatus } from '../../types';

export function PriorityBadge({ priority }: { priority: Priority }) {
  const styles: Record<Priority, string> = {
    low: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400',
    medium: 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-400',
    high: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400',
    critical: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400',
  };
  return <span className={cn('chip', styles[priority])}>{priority}</span>;
}

export function StatusBadge({ status }: { status: TaskStatus }) {
  const styles: Record<TaskStatus, string> = {
    pending: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
    in_progress: 'bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-300',
    completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400',
    archived: 'bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400',
  };
  const label = status === 'in_progress' ? 'In Progress' : status[0].toUpperCase() + status.slice(1);
  return <span className={cn('chip', styles[status])}>{label}</span>;
}
