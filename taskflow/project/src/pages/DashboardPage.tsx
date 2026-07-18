import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, ListTodo, CheckCircle2, Clock, AlertTriangle,
  CalendarClock, TrendingUp, Activity,
} from 'lucide-react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  ArcElement, PointElement, LineElement, Tooltip, Legend, Filler,
} from 'chart.js';
import { Pie, Bar, Line } from 'react-chartjs-2';
import { useTasks } from '../hooks/useTasks';
import { useAuth } from '../context/AuthContext';
import { isOverdue, isDueToday, productivityScore, relativeDueLabel, formatDate } from '../lib/utils';
import { PomodoroTimer } from '../components/PomodoroTimer';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement, Tooltip, Legend, Filler);

export function DashboardPage() {
  const { tasks, loading } = useTasks();
  const { profile } = useAuth();

  const stats = useMemo(() => {
    const active = tasks.filter((t) => t.status !== 'archived');
    const completed = tasks.filter((t) => t.status === 'completed');
    const pending = active.filter((t) => t.status !== 'completed');
    const overdue = active.filter(isOverdue);
    const today = active.filter(isDueToday);
    const score = productivityScore({
      total: active.length,
      completed: completed.length,
      overdue: overdue.length,
    });
    const completionPct = active.length ? Math.round((completed.length / active.length) * 100) : 0;
    return { total: active.length, completed: completed.length, pending: pending.length, overdue: overdue.length, today: today.length, score, completionPct };
  }, [tasks]);

  const categoryData = useMemo(() => {
    const counts: Record<string, number> = {};
    tasks.filter((t) => t.status !== 'archived').forEach((t) => {
      counts[t.category] = (counts[t.category] ?? 0) + 1;
    });
    return counts;
  }, [tasks]);

  const statusPie = useMemo(() => {
    const pending = tasks.filter((t) => t.status === 'pending' || t.status === 'in_progress').length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const archived = tasks.filter((t) => t.status === 'archived').length;
    return {
      labels: ['Active', 'Completed', 'Archived'],
      datasets: [
        {
          data: [pending, completed, archived],
          backgroundColor: ['#3385ff', '#10b981', '#71717a'],
          borderWidth: 0,
          hoverOffset: 8,
        },
      ],
    };
  }, [tasks]);

  const weeklyData = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const created = new Array(7).fill(0);
    const completed = new Array(7).fill(0);
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      tasks.forEach((t) => {
        if (t.created_at.slice(0, 10) === key) created[6 - i]++;
        if (t.completed_at?.slice(0, 10) === key) completed[6 - i]++;
      });
    }
    return {
      labels: days,
      datasets: [
        { label: 'Created', data: created, backgroundColor: '#3385ff', borderRadius: 6 },
        { label: 'Completed', data: completed, backgroundColor: '#10b981', borderRadius: 6 },
      ],
    };
  }, [tasks]);

  const trendData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    const labels: string[] = [];
    const created: number[] = [];
    const completed: number[] = [];
    for (let i = 5; i >= 0; i--) {
      const m = new Date(now.getFullYear(), now.getMonth() - i, 1);
      labels.push(months[m.getMonth()]);
      const key = `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, '0')}`;
      created.push(tasks.filter((t) => t.created_at.slice(0, 7) === key).length);
      completed.push(tasks.filter((t) => t.completed_at?.slice(0, 7) === key).length);
    }
    return {
      labels,
      datasets: [
        { label: 'Created', data: created, borderColor: '#3385ff', backgroundColor: 'rgba(51,133,255,0.15)', tension: 0.4, fill: true },
        { label: 'Completed', data: completed, borderColor: '#10b981', backgroundColor: 'rgba(16,185,129,0.15)', tension: 0.4, fill: true },
      ],
    };
  }, [tasks]);

  const upcoming = useMemo(() => {
    return tasks
      .filter((t) => t.status !== 'completed' && t.status !== 'archived' && t.due_date)
      .sort((a, b) => (a.due_date ?? '').localeCompare(b.due_date ?? ''))
      .slice(0, 5);
  }, [tasks]);

  const cards = [
    { label: 'Total Tasks', value: stats.total, icon: ListTodo, color: 'from-brand-500 to-brand-600' },
    { label: 'Completed', value: stats.completed, icon: CheckCircle2, color: 'from-emerald-500 to-emerald-600' },
    { label: 'Pending', value: stats.pending, icon: Clock, color: 'from-amber-500 to-amber-600' },
    { label: 'Overdue', value: stats.overdue, icon: AlertTriangle, color: 'from-rose-500 to-rose-600' },
    { label: 'Today', value: stats.today, icon: CalendarClock, color: 'from-accent-500 to-accent-600' },
    { label: 'Completion', value: `${stats.completionPct}%`, icon: TrendingUp, color: 'from-violet-500 to-violet-600' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <LayoutDashboard size={24} /> Dashboard
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Welcome back, {profile?.full_name || 'User'}. Here&apos;s your productivity snapshot.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {cards.map((c, i) => (
          <motion.div
            key={c.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="card p-4"
          >
            <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${c.color} flex items-center justify-center mb-3`}>
              <c.icon className="text-white" size={20} />
            </div>
            <p className="text-2xl font-bold">{loading ? '–' : c.value}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{c.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Productivity score + Pomodoro */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card p-6 lg:col-span-1 flex flex-col items-center justify-center">
          <div className="relative h-36 w-36">
            <svg className="h-36 w-36 -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="10" className="text-slate-100 dark:text-slate-800" />
              <motion.circle
                cx="60" cy="60" r="52" fill="none" stroke="url(#grad)" strokeWidth="10" strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 52}
                initial={{ strokeDashoffset: 2 * Math.PI * 52 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 52 * (1 - stats.score / 100) }}
                transition={{ duration: 1, ease: 'easeOut' }}
              />
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#3385ff" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold">{stats.score}</span>
              <span className="text-xs text-slate-500">Productivity</span>
            </div>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-3 text-center">
            Based on completion rate minus overdue penalty.
          </p>
        </div>

        <div className="card p-6 lg:col-span-2">
          <h3 className="font-semibold mb-4 flex items-center gap-2"><Activity size={18} /> Weekly Progress</h3>
          <div className="h-56">
            <Bar data={weeklyData} options={{
              responsive: true, maintainAspectRatio: false,
              plugins: { legend: { position: 'bottom' } },
              scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
            }} />
          </div>
        </div>
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="font-semibold mb-4">Task Completion</h3>
          <div className="h-64">
            <Pie data={statusPie} options={{
              responsive: true, maintainAspectRatio: false,
              plugins: { legend: { position: 'bottom' } },
            }} />
          </div>
        </div>
        <div className="card p-6">
          <h3 className="font-semibold mb-4">Tasks per Category</h3>
          <div className="h-64">
            <Bar
              data={{
                labels: Object.keys(categoryData),
                datasets: [{
                  data: Object.values(categoryData),
                  backgroundColor: ['#3385ff', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#71717a'],
                  borderRadius: 6,
                }],
              }}
              options={{
                responsive: true, maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
              }}
            />
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="font-semibold mb-4">Productivity Trend (6 months)</h3>
        <div className="h-64">
          <Line data={trendData} options={{
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom' } },
            scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
          }} />
        </div>
      </div>

      {/* Upcoming + Pomodoro */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card p-6 lg:col-span-2">
          <h3 className="font-semibold mb-4">Upcoming Deadlines</h3>
          {upcoming.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">No upcoming deadlines. You&apos;re all caught up!</p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {upcoming.map((t) => (
                <li key={t.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium text-sm">{t.title}</p>
                    <p className="text-xs text-slate-500">{t.category} • {t.priority}</p>
                  </div>
                  <span className={`chip ${isOverdue(t) ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>
                    {relativeDueLabel(t.due_date)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card p-6">
          <h3 className="font-semibold mb-4">Pomodoro Timer</h3>
          <PomodoroTimer />
        </div>
      </div>

      {profile && (
        <p className="text-xs text-slate-400 text-center">
          Joined {formatDate(profile.created_at)} • Last login {profile.last_login_at ? formatDate(profile.last_login_at, 'MMM d, yyyy HH:mm') : '—'}
        </p>
      )}
    </div>
  );
}
