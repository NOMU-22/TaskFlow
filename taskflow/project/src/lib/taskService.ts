import { supabase } from './supabaseClient';
import type { Task, TaskActivity, Subtask, TaskNote, TaskStatus } from '../types';

const TABLE = 'tasks';

export async function fetchTasks(): Promise<{ data: Task[] | null; error: string | null }> {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('created_at', { ascending: false });
  return { data: data as Task[] | null, error: error?.message ?? null };
}

export async function fetchTask(id: string) {
  const { data, error } = await supabase.from(TABLE).select('*').eq('id', id).maybeSingle();
  return { data: data as Task | null, error: error?.message ?? null };
}

export async function createTask(
  payload: Partial<Task>
): Promise<{ data: Task | null; error: string | null }> {
  const { data, error } = await supabase.from(TABLE).insert(payload).select().single();
  if (data) await logActivity(data.id, 'created', `Task "${data.title}" created`);
  return { data: data as Task | null, error: error?.message ?? null };
}

export async function updateTask(
  id: string,
  patch: Partial<Task>
): Promise<{ data: Task | null; error: string | null }> {
  const { data, error } = await supabase.from(TABLE).update(patch).eq('id', id).select().single();
  if (data) await logActivity(id, 'updated', `Task "${data.title}" updated`);
  return { data: data as Task | null, error: error?.message ?? null };
}

export async function deleteTask(id: string): Promise<{ error: string | null }> {
  const { error } = await supabase.from(TABLE).delete().eq('id', id);
  return { error: error?.message ?? null };
}

export async function setStatus(id: string, status: TaskStatus): Promise<{ error: string | null }> {
  const patch: Partial<Task> = {
    status,
    completed_at: status === 'completed' ? new Date().toISOString() : null,
    archived_at: status === 'archived' ? new Date().toISOString() : null,
  };
  const { error } = await supabase.from(TABLE).update(patch).eq('id', id);
  if (!error) await logActivity(id, status, `Status changed to ${status}`);
  return { error: error?.message ?? null };
}

export async function archiveTask(id: string): Promise<{ error: string | null }> {
  return setStatus(id, 'archived');
}

export async function restoreTask(id: string): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from(TABLE)
    .update({ status: 'pending', archived_at: null })
    .eq('id', id);
  if (!error) await logActivity(id, 'restored', 'Task restored from archive');
  return { error: error?.message ?? null };
}

export async function duplicateTask(id: string): Promise<{ data: Task | null; error: string | null }> {
  const { data: task, error } = await fetchTask(id);
  if (error || !task) return { data: null, error };
  const { id: _omit, created_at, updated_at, ...rest } = task;
  void _omit; void created_at; void updated_at;
  const { data: dup, error: dupErr } = await supabase
    .from(TABLE)
    .insert({ ...rest, title: `${task.title} (copy)`, status: 'pending', completed_at: null, archived_at: null })
    .select()
    .single();
  if (dup) await logActivity(dup.id, 'created', `Duplicated from "${task.title}"`);
  return { data: dup as Task | null, error: dupErr?.message ?? null };
}

export async function bulkUpdate(ids: string[], patch: Partial<Task>): Promise<{ error: string | null }> {
  const { error } = await supabase.from(TABLE).update(patch).in('id', ids);
  return { error: error?.message ?? null };
}

export async function bulkDelete(ids: string[]): Promise<{ error: string | null }> {
  const { error } = await supabase.from(TABLE).delete().in('id', ids);
  return { error: error?.message ?? null };
}

export async function bulkComplete(ids: string[]): Promise<{ error: string | null }> {
  return bulkUpdate(ids, { status: 'completed', completed_at: new Date().toISOString() });
}

export async function bulkArchive(ids: string[]): Promise<{ error: string | null }> {
  return bulkUpdate(ids, { status: 'archived', archived_at: new Date().toISOString() });
}

// Subtasks
export async function fetchSubtasks(taskId: string): Promise<{ data: Subtask[] | null; error: string | null }> {
  const { data, error } = await supabase
    .from('subtasks')
    .select('*')
    .eq('task_id', taskId)
    .order('sort_order', { ascending: true });
  return { data: data as Subtask[] | null, error: error?.message ?? null };
}

export async function addSubtask(taskId: string, title: string): Promise<{ error: string | null }> {
  const { error } = await supabase.from('subtasks').insert({ task_id: taskId, title });
  return { error: error?.message ?? null };
}

export async function toggleSubtask(id: string, is_completed: boolean): Promise<{ error: string | null }> {
  const { error } = await supabase.from('subtasks').update({ is_completed }).eq('id', id);
  return { error: error?.message ?? null };
}

export async function deleteSubtask(id: string): Promise<{ error: string | null }> {
  const { error } = await supabase.from('subtasks').delete().eq('id', id);
  return { error: error?.message ?? null };
}

// Notes
export async function fetchNotes(taskId: string): Promise<{ data: TaskNote[] | null; error: string | null }> {
  const { data, error } = await supabase
    .from('task_notes')
    .select('*')
    .eq('task_id', taskId)
    .order('created_at', { ascending: false });
  return { data: data as TaskNote[] | null, error: error?.message ?? null };
}

export async function addNote(taskId: string, content: string): Promise<{ error: string | null }> {
  const { error } = await supabase.from('task_notes').insert({ task_id: taskId, content });
  return { error: error?.message ?? null };
}

export async function deleteNote(id: string): Promise<{ error: string | null }> {
  const { error } = await supabase.from('task_notes').delete().eq('id', id);
  return { error: error?.message ?? null };
}

// Activity
export async function fetchActivity(taskId: string): Promise<{ data: TaskActivity[] | null; error: string | null }> {
  const { data, error } = await supabase
    .from('task_activity')
    .select('*')
    .eq('task_id', taskId)
    .order('created_at', { ascending: false });
  return { data: data as TaskActivity[] | null, error: error?.message ?? null };
}

export async function logActivity(taskId: string, action: string, detail: string | null): Promise<void> {
  await supabase.from('task_activity').insert({ task_id: taskId, action, detail });
}
