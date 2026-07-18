import { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Focus, ChevronLeft, ChevronRight, CheckCircle2, Clock } from 'lucide-react';
import { useTasks } from '../hooks/useTasks';
import { PomodoroTimer } from '../components/PomodoroTimer';
import { PriorityBadge, StatusBadge } from '../components/ui/Badges';
import { relativeDueLabel, isOverdue, cn } from '../lib/utils';
import type { Task } from '../types';

export function FocusModePage() {
  const { tasks, setStatus } = useTasks();
  const active = useMemo(
    () => tasks.filter((t) => t.status !== 'completed' && t.status !== 'archived'),
    [tasks]
  );
  const [index, setIndex] = useState(0);

  useEffect(() => { if (index >= active.length) setIndex(0); }, [active.length, index]);

  const current: Task | null = active[index] ?? null;

  return (
    <div className="min-h-[80vh] flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2"><Focus size={24} /> Focus Mode</h1>
        <div className="flex gap-1">
          <button disabled={index === 0} onClick={() => setIndex((i) => Math.max(0, i - 1))} className="btn-ghost !p-2"><ChevronLeft size={18} /></button>
          <span className="text-sm text-slate-500 self-center">{index + 1} / {Math.max(1, active.length)}</span>
          <button disabled={index >= active.length - 1} onClick={() => setIndex((i) => Math.min(active.length - 1, i + 1))} className="btn-ghost !p-2"><ChevronRight size={18} /></button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {current ? (
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
            className="flex-1 flex flex-col items-center justify-center"
          >
            <div className="card p-8 md:p-12 max-w-2xl w-full text-center">
              <div className="flex justify-center gap-2 mb-4">
                <PriorityBadge priority={current.priority} />
                <StatusBadge status={current.status} />
              </div>
              <h2 className="text-2xl md:text-3xl font-bold mb-3">{current.title}</h2>
              {current.description && (
                <p className="text-slate-500 dark:text-slate-400 mb-4 whitespace-pre-wrap">{current.description}</p>
              )}
              {current.due_date && (
                <p className={cn('inline-flex items-center gap-1.5 text-sm', isOverdue(current) ? 'text-rose-500' : 'text-slate-500')}>
                  <Clock size={14} /> {relativeDueLabel(current.due_date)}
                </p>
              )}
              <div className="mt-8">
                <PomodoroTimer />
              </div>
              <button
                onClick={() => setStatus(current.id, 'completed')}
                className="btn-primary mt-8"
              >
                <CheckCircle2 size={16} /> Mark complete
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-success-500 to-accent-500 flex items-center justify-center mb-4">
              <CheckCircle2 className="text-white" size={28} />
            </div>
            <h2 className="text-xl font-semibold">All clear!</h2>
            <p className="text-sm text-slate-500 mt-1">No active tasks. Time to take a break.</p>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
