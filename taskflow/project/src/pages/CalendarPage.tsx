import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, CalendarDays, X } from 'lucide-react';
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth,
  addMonths, subMonths, parseISO, isToday,
} from 'date-fns';
import { useTasks } from '../hooks/useTasks';
import type { Task } from '../types';
import { PriorityBadge } from '../components/ui/Badges';
import { cn } from '../lib/utils';

export function CalendarPage() {
  const { tasks, loading } = useTasks();
  const [cursor, setCursor] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);

  const days = useMemo(() => {
    const start = startOfMonth(cursor);
    const end = endOfMonth(cursor);
    const leading = start.getDay();
    const gridStart = new Date(start);
    gridStart.setDate(start.getDate() - leading);
    const trailing = 6 - end.getDay();
    const gridEnd = new Date(end);
    gridEnd.setDate(end.getDate() + trailing);
    return eachDayOfInterval({ start: gridStart, end: gridEnd });
  }, [cursor]);

  const tasksByDay = useMemo(() => {
    const map = new Map<string, Task[]>();
    tasks.forEach((t) => {
      if (!t.due_date) return;
      const key = t.due_date.slice(0, 10);
      const arr = map.get(key) ?? [];
      arr.push(t);
      map.set(key, arr);
    });
    return map;
  }, [tasks]);

  const selectedTasks = selectedDay ? tasksByDay.get(format(selectedDay, 'yyyy-MM-dd')) ?? [] : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><CalendarDays size={24} /> Calendar</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Tasks scheduled across the month.</p>
      </div>

      <div className="card p-4 md:p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">{format(cursor, 'MMMM yyyy')}</h2>
          <div className="flex gap-1">
            <button onClick={() => setCursor((c) => subMonths(c, 1))} className="btn-ghost !p-2"><ChevronLeft size={18} /></button>
            <button onClick={() => setCursor(new Date())} className="btn-ghost text-sm">Today</button>
            <button onClick={() => setCursor((c) => addMonths(c, 1))} className="btn-ghost !p-2"><ChevronRight size={18} /></button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-400 mb-2">
          {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d) => <div key={d}>{d}</div>)}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {days.map((day) => {
            const key = format(day, 'yyyy-MM-dd');
            const dayTasks = tasksByDay.get(key) ?? [];
            const inMonth = isSameMonth(day, cursor);
            const today = isToday(day);
            return (
              <button
                key={key}
                onClick={() => setSelectedDay(day)}
                className={cn(
                  'relative min-h-[72px] md:min-h-[96px] rounded-lg p-1.5 text-left transition border',
                  inMonth ? 'bg-white dark:bg-slate-900' : 'bg-slate-50 dark:bg-slate-950 text-slate-400',
                  today && 'border-brand-500 ring-1 ring-brand-500/30',
                  !today && 'border-transparent hover:border-slate-200 dark:hover:border-slate-700'
                )}
              >
                <span className={cn('text-xs font-medium block', today && 'text-brand-600')}>{format(day, 'd')}</span>
                <div className="mt-1 space-y-0.5">
                  {dayTasks.slice(0, 3).map((t) => (
                    <div
                      key={t.id}
                      className={cn(
                        'text-[10px] truncate px-1 py-0.5 rounded',
                        t.status === 'completed' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400' :
                        t.status === 'archived' ? 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800' :
                        'bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-300'
                      )}
                    >
                      {t.title}
                    </div>
                  ))}
                  {dayTasks.length > 3 && (
                    <div className="text-[10px] text-slate-400 px-1">+{dayTasks.length - 3} more</div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {selectedDay && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">{format(selectedDay, 'EEEE, MMM d, yyyy')}</h3>
              <button onClick={() => setSelectedDay(null)} className="btn-ghost !p-2"><X size={16} /></button>
            </div>
            {loading ? (
              <p className="text-sm text-slate-500">Loading…</p>
            ) : selectedTasks.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">No tasks scheduled for this day.</p>
            ) : (
              <ul className="space-y-2">
                {selectedTasks.map((t) => (
                  <li key={t.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900">
                    <div>
                      <p className="text-sm font-medium">{t.title}</p>
                      <p className="text-xs text-slate-500">{t.category}</p>
                    </div>
                    <PriorityBadge priority={t.priority} />
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

void parseISO; void isSameDay;
