import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2, Circle, Clock, Archive, RotateCcw, Pencil, Trash2,
  Copy, Paperclip, Link as LinkIcon, Tag,
} from 'lucide-react';
import type { Task, TaskStatus } from '../types';
import { PriorityBadge, StatusBadge } from './ui/Badges';
import { relativeDueLabel, isOverdue, formatDate, cn } from '../lib/utils';

interface Props {
  task: Task;
  selected: boolean;
  onToggleSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onComplete: () => void;
  onSetStatus: (s: TaskStatus) => void;
  onArchive: () => void;
  onRestore: () => void;
  onDuplicate: () => void;
}

export function TaskCard({
  task, selected, onToggleSelect, onEdit, onDelete, onComplete,
  onSetStatus, onArchive, onRestore, onDuplicate,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const overdue = isOverdue(task);
  const isArchived = task.status === 'archived';
  const isCompleted = task.status === 'completed';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'card p-4 border-l-4 group',
        task.color ? '' : 'border-l-transparent',
        overdue && !isArchived && 'border-l-rose-500',
        isCompleted && 'opacity-75'
      )}
      style={task.color ? { borderLeftColor: task.color } : undefined}
    >
      <div className="flex items-start gap-3">
        <button
          onClick={onToggleSelect}
          className={cn(
            'mt-0.5 h-5 w-5 rounded-md border flex items-center justify-center transition',
            selected
              ? 'bg-brand-600 border-brand-600 text-white'
              : 'border-slate-300 dark:border-slate-600 hover:border-brand-500'
          )}
          aria-label="Select task"
        >
          {selected && <CheckCircle2 size={14} />}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3
              className={cn('font-semibold text-sm leading-snug cursor-pointer', isCompleted && 'line-through text-slate-400')}
              onClick={() => setExpanded((e) => !e)}
            >
              {task.title}
            </h3>
            {isRecurringIcon(task)}
          </div>

          {task.description && (
            <p className={cn('text-xs text-slate-500 dark:text-slate-400 mt-1', !expanded && 'line-clamp-2')}>
              {task.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-1.5 mt-3">
            <PriorityBadge priority={task.priority} />
            <StatusBadge status={task.status} />
            {task.due_date && (
              <span className={cn(
                'chip',
                overdue ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              )}>
                <Clock size={12} /> {relativeDueLabel(task.due_date)}
              </span>
            )}
            <span className="chip bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {task.category}
            </span>
            {task.tags.slice(0, 2).map((t) => (
              <span key={t} className="chip bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                <Tag size={10} /> {t}
              </span>
            ))}
            {task.tags.length > 2 && <span className="text-xs text-slate-400">+{task.tags.length - 2}</span>}
          </div>

          {expanded && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 space-y-1"
            >
              <p>Created: {formatDate(task.created_at, 'MMM d, yyyy HH:mm')}</p>
              {task.completed_at && <p>Completed: {formatDate(task.completed_at, 'MMM d, yyyy HH:mm')}</p>}
              {task.attachment_url && (
                <a href={task.attachment_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-brand-600 hover:underline">
                  <LinkIcon size={12} /> Attachment
                </a>
              )}
            </motion.div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap gap-1 mt-3 opacity-0 group-hover:opacity-100 transition">
            {!isArchived && !isCompleted && (
              <button onClick={onComplete} className="btn-ghost !px-2 !py-1 text-success-600" title="Mark complete">
                <CheckCircle2 size={14} />
              </button>
            )}
            {!isArchived && (
              <button onClick={() => onSetStatus(isCompleted ? 'pending' : 'in_progress')} className="btn-ghost !px-2 !py-1" title="Toggle progress">
                {isCompleted ? <RotateCcw size={14} /> : <Clock size={14} />}
              </button>
            )}
            <button onClick={onEdit} className="btn-ghost !px-2 !py-1" title="Edit"><Pencil size={14} /></button>
            <button onClick={onDuplicate} className="btn-ghost !px-2 !py-1" title="Duplicate"><Copy size={14} /></button>
            {!isArchived ? (
              <button onClick={onArchive} className="btn-ghost !px-2 !py-1" title="Archive"><Archive size={14} /></button>
            ) : (
              <button onClick={onRestore} className="btn-ghost !px-2 !py-1" title="Restore"><RotateCcw size={14} /></button>
            )}
            <button onClick={onDelete} className="btn-ghost !px-2 !py-1 text-error-600" title="Delete"><Trash2 size={14} /></button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function isRecurringIcon(task: Task) {
  if (!task.is_recurring) return null;
  return (
    <span className="chip bg-accent-500/10 text-accent-600 dark:text-accent-400" title={`Recurring ${task.recurrence}`}>
      <RotateCcw size={10} /> {task.recurrence}
    </span>
  );
}

void Paperclip; void Circle;
