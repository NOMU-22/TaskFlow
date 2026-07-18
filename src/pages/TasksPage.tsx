import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus, Search, Filter, SortDesc, CheckSquare, Archive, Trash2,
  Download, Upload,
} from 'lucide-react';
import { useTasks, filterTasks, sortTasks, searchTasks } from '../hooks/useTasks';
import type { FilterOption, SortOption, Task } from '../types';
import { TaskFormModal } from '../components/TaskFormModal';
import { TaskCard } from '../components/TaskCard';
import { TaskCardSkeleton, EmptyState } from '../components/ui/States';
import { downloadFile, toCSV } from '../lib/utils';
import toast from 'react-hot-toast';

const FILTERS: { value: FilterOption; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
  { value: 'high_priority', label: 'High Priority' },
  { value: 'today', label: 'Today' },
  { value: 'tomorrow', label: 'Tomorrow' },
  { value: 'this_week', label: 'This Week' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'archived', label: 'Archived' },
];

const SORTS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'priority', label: 'Priority' },
  { value: 'alphabetical', label: 'A–Z' },
  { value: 'due_date', label: 'Due Date' },
];

const PAGE_SIZE = 8;

export function TasksPage() {
  const {
    tasks, loading, createTask, updateTask, deleteTask, setStatus,
    archiveTask, restoreTask, duplicateTask, bulkDelete, bulkComplete, bulkArchive,
  } = useTasks();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterOption>('all');
  const [sort, setSort] = useState<SortOption>('newest');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);

  const visible = useMemo(() => {
    const result = sortTasks(searchTasks(filterTasks(tasks, filter), query), sort);
    return result;
  }, [tasks, filter, sort, query]);

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const pageItems = visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openNew = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (t: Task) => { setEditing(t); setModalOpen(true); };

  const toggleSelect = (id: string) => {
    setSelected((p) => {
      const next = new Set(p);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const clearSelection = () => setSelected(new Set());

  const handleBulk = async (action: 'complete' | 'archive' | 'delete') => {
    const ids = Array.from(selected);
    if (ids.length === 0) return;
    if (action === 'complete') await bulkComplete(ids);
    if (action === 'archive') await bulkArchive(ids);
    if (action === 'delete') await bulkDelete(ids);
    clearSelection();
  };

  const handleExportCSV = () => {
    const rows = visible.map((t) => ({
      id: t.id, title: t.title, description: t.description,
      due_date: t.due_date ?? '', priority: t.priority, category: t.category,
      status: t.status, tags: t.tags.join('|'), created_at: t.created_at,
    }));
    downloadFile('tasks.csv', toCSV(rows, ['id','title','description','due_date','priority','category','status','tags','created_at']), 'text/csv');
    toast.success('Exported CSV');
  };

  const handleImportCSV = async (file: File) => {
    const text = await file.text();
    const lines = text.split('\n').filter(Boolean);
    const headers = lines[0].split(',');
    let count = 0;
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',');
      const row: Record<string, string> = {};
      headers.forEach((h, idx) => (row[h.trim()] = (cols[idx] ?? '').trim()));
      const created = await createTask({
        title: row.title || 'Imported task',
        description: row.description || '',
        due_date: row.due_date ? new Date(row.due_date).toISOString() : null,
        priority: (row.priority as Task['priority']) || 'medium',
        category: row.category || 'Personal',
        tags: row.tags ? row.tags.split('|') : [],
        status: (row.status as Task['status']) || 'pending',
      });
      if (created) count++;
    }
    toast.success(`Imported ${count} task(s)`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">My Tasks</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{visible.length} task(s) shown</p>
        </div>
        <div className="flex gap-2">
          <label className="btn-ghost cursor-pointer">
            <Upload size={16} /> Import
            <input type="file" accept=".csv" className="hidden" onChange={(e) => e.target.files?.[0] && handleImportCSV(e.target.files[0])} />
          </label>
          <button onClick={handleExportCSV} className="btn-ghost"><Download size={16} /> Export</button>
          <button onClick={openNew} className="btn-primary"><Plus size={16} /> New Task</button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="card p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              className="input pl-10"
              placeholder="Search title, description, category, tags…"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            />
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
              <select
                className="input pl-9 pr-8"
                value={filter}
                onChange={(e) => { setFilter(e.target.value as FilterOption); setPage(1); }}
              >
                {FILTERS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
              </select>
            </div>
            <div className="relative">
              <SortDesc className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
              <select className="input pl-9 pr-8" value={sort} onChange={(e) => setSort(e.target.value as SortOption)}>
                {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Bulk actions */}
        {selected.size > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
            className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800"
          >
            <span className="text-sm font-medium">{selected.size} selected</span>
            <button onClick={() => handleBulk('complete')} className="btn-ghost text-success-600"><CheckSquare size={16} /> Complete</button>
            <button onClick={() => handleBulk('archive')} className="btn-ghost"><Archive size={16} /> Archive</button>
            <button onClick={() => handleBulk('delete')} className="btn-ghost text-error-600"><Trash2 size={16} /> Delete</button>
            <button onClick={clearSelection} className="btn-ghost ml-auto">Clear</button>
          </motion.div>
        )}
      </div>

      {/* List */}
      {loading ? (
        <div className="grid md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <TaskCardSkeleton key={i} />)}
        </div>
      ) : pageItems.length === 0 ? (
        <EmptyState
          title="No tasks here"
          description="Create your first task to get started, or change your filters."
          icon={Plus}
          action={<button onClick={openNew} className="btn-primary"><Plus size={16} /> New Task</button>}
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {pageItems.map((t) => (
            <TaskCard
              key={t.id}
              task={t}
              selected={selected.has(t.id)}
              onToggleSelect={() => toggleSelect(t.id)}
              onEdit={() => openEdit(t)}
              onDelete={() => deleteTask(t.id)}
              onComplete={() => setStatus(t.id, 'completed')}
              onSetStatus={(s) => setStatus(t.id, s)}
              onArchive={() => archiveTask(t.id)}
              onRestore={() => restoreTask(t.id)}
              onDuplicate={() => duplicateTask(t.id)}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="btn-ghost">Prev</button>
          <span className="text-sm text-slate-500">Page {page} of {totalPages}</span>
          <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)} className="btn-ghost">Next</button>
        </div>
      )}

      <TaskFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={async (payload) => {
          if (editing) await updateTask(editing.id, payload);
          else await createTask(payload);
        }}
        initial={editing}
      />
    </div>
  );
}


