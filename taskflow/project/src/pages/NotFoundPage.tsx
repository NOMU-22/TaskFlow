import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, AlertTriangle } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 px-6 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        <div className="h-20 w-20 rounded-3xl bg-gradient-to-br from-amber-400 to-rose-500 flex items-center justify-center mx-auto">
          <AlertTriangle className="text-white" size={36} />
        </div>
        <div>
          <h1 className="text-6xl font-bold">404</h1>
          <p className="text-slate-500 mt-2">This page wandered off your task list.</p>
        </div>
        <Link to="/dashboard" className="btn-primary inline-flex">
          <Home size={16} /> Back to Dashboard
        </Link>
      </motion.div>
    </div>
  );
}
