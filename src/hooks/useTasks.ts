import { useCallback, useEffect, useState } from 'react';
import {
  fetchTasks,
  createTask as svcCreate,
  updateTask as svcUpdate,
  deleteTask as svcDelete,
  setStatus as svcSetStatus,
  archiveTask as svcArchive,
  restoreTask as svcRestore,
  duplicateTask as svcDuplicate,
  bulkDelete as svcBulkDelete,
  bulkComplete as svcBulkComplete,
  bulkArchive as svcBulkArchive,
} from '../lib/taskService';
import type { Task, FilterOption, SortOption } from '../types';
import {
  isOverdue,
  isDueToday,
  isDueTomorrow,
  isDueThisWeek,
  PRIORITY_ORDER,
} from '../lib/utils';
import toast from 'react-hot-toast';

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await fetchTasks();
    if (error) {
      setError(error);
      toast.error('Failed to load tasks');
    } else {
      setTasks(data ?? []);
      setError(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const createTask = useCallback(async (payload: Partial<Task>) => {
    const { data, error } = await svcCreate(payload);
    if (error) { toast.error(error); return null; }
    if (data) {
      setTasks((p) => [data, ...p]);
      toast.success('Task added');
    }
    return data;
  }, []);

  const updateTask = useCallback(async (id: string, patch: Partial<Task>) => {
    const { data, error } = await svcUpdate(id, patch);
    if (error) { toast.error(error); return; }
    if (data) {
      setTasks((p) => p.map((t) => (t.id === id ? data : t)));
      toast.success('Task updated');
    }
  }, []);

  const deleteTask = useCallback(async (id: string) => {
    const { error } = await svcDelete(id);
    if (error) { toast.error(error); return; }
    setTasks((p) => p.filter((t) => t.id !== id));
    toast.success('Task deleted');
  }, []);

  const setStatus = useCallback(async (id: string, status: Task['status']) => {
    const { error } = await svcSetStatus(id, status);
    if (error) { toast.error(error); return; }
    setTasks((p) =>
      p.map((t) =>
        t.id === id
          ? {
              ...t,
              status,
              completed_at: status === 'completed' ? new Date().toISOString() : null,
              archived_at: status === 'archived' ? new Date().toISOString() : null,
            }
          : t
      )
    );
    if (status === 'completed') toast.success('Task completed');
    else toast.success(`Status: ${status}`);
  }, []);

  const archiveTask = useCallback(async (id: string) => {
    const { error } = await svcArchive(id);
    if (error) { toast.error(error); return; }
    setTasks((p) => p.map((t) => (t.id === id ? { ...t, status: 'archived', archived_at: new Date().toISOString() } : t)));
    toast.success('Task archived');
  }, []);

  const restoreTask = useCallback(async (id: string) => {
    const { error } = await svcRestore(id);
    if (error) { toast.error(error); return; }
    setTasks((p) => p.map((t) => (t.id === id ? { ...t, status: 'pending', archived_at: null } : t)));
    toast.success('Task restored');
  }, []);

  const duplicateTask = useCallback(async (id: string) => {
    const { data, error } = await svcDuplicate(id);
    if (error) { toast.error(error); return; }
    if (data) {
      setTasks((p) => [data, ...p]);
      toast.success('Task duplicated');
    }
  }, []);

  const bulkDelete = useCallback(async (ids: string[]) => {
    const { error } = await svcBulkDelete(ids);
    if (error) { toast.error(error); return; }
    setTasks((p) => p.filter((t) => !ids.includes(t.id)));
    toast.success(`${ids.length} task(s) deleted`);
  }, []);

  const bulkComplete = useCallback(async (ids: string[]) => {
    const { error } = await svcBulkComplete(ids);
    if (error) { toast.error(error); return; }
    setTasks((p) =>
      p.map((t) => (ids.includes(t.id) ? { ...t, status: 'completed', completed_at: new Date().toISOString() } : t))
    );
    toast.success(`${ids.length} task(s) completed`);
  }, []);

  const bulkArchive = useCallback(async (ids: string[]) => {
    const { error } = await svcBulkArchive(ids);
    if (error) { toast.error(error); return; }
    setTasks((p) =>
      p.map((t) => (ids.includes(t.id) ? { ...t, status: 'archived', archived_at: new Date().toISOString() } : t))
    );
    toast.success(`${ids.length} task(s) archived`);
  }, []);

  return {
    tasks, loading, error, reload: load,
    createTask, updateTask, deleteTask, setStatus,
    archiveTask, restoreTask, duplicateTask,
    bulkDelete, bulkComplete, bulkArchive,
  };
}

export function filterTasks(tasks: Task[], filter: FilterOption): Task[] {
  switch (filter) {
    case 'pending': return tasks.filter((t) => t.status === 'pending' || t.status === 'in_progress');
    case 'completed': return tasks.filter((t) => t.status === 'completed');
    case 'high_priority': return tasks.filter((t) => t.priority === 'high' || t.priority === 'critical');
    case 'today': return tasks.filter(isDueToday);
    case 'tomorrow': return tasks.filter(isDueTomorrow);
    case 'this_week': return tasks.filter(isDueThisWeek);
    case 'overdue': return tasks.filter(isOverdue);
    case 'archived': return tasks.filter((t) => t.status === 'archived');
    case 'all':
    default: return tasks.filter((t) => t.status !== 'archived');
  }
}

export function sortTasks(tasks: Task[], sort: SortOption): Task[] {
  const arr = [...tasks];
  switch (sort) {
    case 'oldest': return arr.sort((a, b) => a.created_at.localeCompare(b.created_at));
    case 'priority': return arr.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
    case 'alphabetical': return arr.sort((a, b) => a.title.localeCompare(b.title));
    case 'due_date':
      return arr.sort((a, b) => {
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return a.due_date.localeCompare(b.due_date);
      });
    case 'newest':
    default: return arr.sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
}

export function searchTasks(tasks: Task[], query: string): Task[] {
  const q = query.trim().toLowerCase();
  if (!q) return tasks;
  return tasks.filter(
    (t) =>
      t.title.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q) ||
      t.tags.some((tag) => tag.toLowerCase().includes(q))
  );
}
