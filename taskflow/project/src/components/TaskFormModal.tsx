import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Tag, Flag, Folder, Repeat, Link2 } from 'lucide-react';
import { CATEGORIES, type Priority, type Recurrence, type Task } from '../types';
import toast from 'react-hot-toast';

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: Partial<Task>) => Promise<void>;
  initial?: Task | null;
}

interface FormValues {
  title: string;
  description: string;
  due_date: string;
  priority: Priority;
  category: string;
  tags: string;
  color: string;
  is_recurring: boolean;
  recurrence: Recurrence;
  attachment_url: string;
}

export function TaskFormModal({ open, onClose, onSubmit, initial }: Props) {
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, reset, watch, setValue } = useForm<FormValues>({
    defaultValues: {
      title: '', description: '', due_date: '', priority: 'medium',
      category: 'Personal', tags: '', color: '', is_recurring: false,
      recurrence: 'daily', attachment_url: '',
    },
  });
  const isRecurring = watch('is_recurring');

  useEffect(() => {
    if (initial) {
      reset({
        title: initial.title,
        description: initial.description,
        due_date: initial.due_date ? initial.due_date.slice(0, 16) : '',
        priority: initial.priority,
        category: initial.category,
        tags: initial.tags.join(', '),
        color: initial.color ?? '',
        is_recurring: initial.is_recurring,
        recurrence: initial.recurrence ?? 'daily',
        attachment_url: initial.attachment_url ?? '',
      });
    } else {
      reset({
        title: '', description: '', due_date: '', priority: 'medium',
        category: 'Personal', tags: '', color: '', is_recurring: false,
        recurrence: 'daily', attachment_url: '',
      });
    }
  }, [initial, reset, open]);

  const submit = async (values: FormValues) => {
    if (!values.title.trim()) { toast.error('Title is required'); return; }
    setSubmitting(true);
    const payload: Partial<Task> = {
      title: values.title.trim(),
      description: values.description.trim(),
      due_date: values.due_date ? new Date(values.due_date).toISOString() : null,
      priority: values.priority,
      category: values.category,
      tags: values.tags.split(',').map((t) => t.trim()).filter(Boolean),
      color: values.color || null,
      is_recurring: values.is_recurring,
      recurrence: values.is_recurring ? values.recurrence : null,
      attachment_url: values.attachment_url || null,
    };
    await onSubmit(payload);
    setSubmitting(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-6"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="card relative w-full max-w-lg max-h-[92vh] overflow-y-auto p-6 rounded-t-3xl md:rounded-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">{initial ? 'Edit Task' : 'New Task'}</h2>
              <button onClick={onClose} className="btn-ghost !p-2"><X size={18} /></button>
            </div>

            <form onSubmit={handleSubmit(submit)} className="space-y-4">
              <div>
                <label className="label">Title</label>
                <input className="input" placeholder="What needs to be done?" {...register('title', { required: true })} />
              </div>

              <div>
                <label className="label">Description</label>
                <textarea className="input min-h-[80px]" placeholder="Add details…" {...register('description')} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label"><Calendar size={14} className="inline mr-1" />Due Date</label>
                  <input type="datetime-local" className="input" {...register('due_date')} />
                </div>
                <div>
                  <label className="label"><Flag size={14} className="inline mr-1" />Priority</label>
                  <select className="input" {...register('priority')}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label"><Folder size={14} className="inline mr-1" />Category</label>
                  <select className="input" {...register('category')}>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Color Label</label>
                  <input type="color" className="input h-[42px] p-1" {...register('color')} />
                </div>
              </div>

              <div>
                <label className="label"><Tag size={14} className="inline mr-1" />Tags (comma separated)</label>
                <input className="input" placeholder="work, urgent" {...register('tags')} />
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="recurring"
                  type="checkbox"
                  className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  {...register('is_recurring')}
                  onChange={(e) => setValue('is_recurring', e.target.checked)}
                />
                <label htmlFor="recurring" className="text-sm flex items-center gap-1">
                  <Repeat size={14} /> Recurring task
                </label>
              </div>
              {isRecurring && (
                <div>
                  <label className="label">Repeat</label>
                  <select className="input" {...register('recurrence')}>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
              )}

              <div>
                <label className="label"><Link2 size={14} className="inline mr-1" />Attachment URL (optional)</label>
                <input className="input" placeholder="https://…" {...register('attachment_url')} />
              </div>

              <div className="flex gap-2 pt-2">
                <button type="submit" disabled={submitting} className="btn-primary flex-1">
                  {submitting ? 'Saving…' : initial ? 'Save changes' : 'Create task'}
                </button>
                <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
