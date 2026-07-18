import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-50 dark:bg-slate-950">
      {/* Left brand panel */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-brand-700 via-brand-600 to-accent-600 text-white relative overflow-hidden">
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-accent-400/20 blur-3xl" />
        <Link to="/" className="flex items-center gap-2 relative z-10">
          <div className="h-10 w-10 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <span className="text-xl font-semibold">TaskFlow</span>
        </Link>
        <div className="relative z-10 space-y-4">
          <h2 className="text-3xl font-bold leading-tight">
            Organize your work.<br />Boost your productivity.
          </h2>
          <p className="text-white/80 max-w-md">
            Kanban boards, recurring tasks, reminders, pomodoro focus mode, analytics, and more — all in one premium workspace.
          </p>
          <ul className="space-y-2 text-white/90 text-sm">
            <li>• Real-time per-user task isolation</li>
            <li>• Drag & drop kanban + calendar views</li>
            <li>• Productivity analytics & charts</li>
            <li>• Dark mode, offline-ready PWA</li>
          </ul>
        </div>
        <p className="text-xs text-white/60 relative z-10">© {new Date().getFullYear()} TaskFlow</p>
      </div>

      {/* Right form panel */}
      <div className="flex items-center justify-center p-6 md:p-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-md"
        >
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-semibold">TaskFlow</span>
          </div>
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-6">{subtitle}</p>
          {children}
          {footer && <div className="mt-6 text-center">{footer}</div>}
        </motion.div>
      </div>
    </div>
  );
}
