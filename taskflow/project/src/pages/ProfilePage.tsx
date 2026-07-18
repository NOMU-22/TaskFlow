import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { User, Mail, Calendar, ListTodo, CheckCircle2, Clock, TrendingUp, LogIn, Save, Upload } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../hooks/useTasks';
import { supabase } from '../lib/supabaseClient';
import { formatDate, isOverdue, productivityScore } from '../lib/utils';
import toast from 'react-hot-toast';

interface FormValues { full_name: string; avatar_url: string }

export function ProfilePage() {
  const { profile, updateProfile } = useAuth();
  const { tasks } = useTasks();
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const { register, handleSubmit, setValue, watch } = useForm<FormValues>({
    defaultValues: { full_name: profile?.full_name ?? '', avatar_url: profile?.avatar_url ?? '' },
  });
  const avatarUrl = watch('avatar_url');

  const stats = (() => {
    const active = tasks.filter((t) => t.status !== 'archived');
    const completed = tasks.filter((t) => t.status === 'completed');
    const pending = active.filter((t) => t.status !== 'completed');
    const overdue = active.filter(isOverdue);
    const score = productivityScore({ total: active.length, completed: completed.length, overdue: overdue.length });
    return { total: active.length, completed: completed.length, pending: pending.length, overdue: overdue.length, score };
  })();

  const handleUpload = async (file: File) => {
    if (!profile) return;
    setUploading(true);
    const ext = file.name.split('.').pop();
    const path = `${profile.id}/avatar-${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage.from('avatars').upload(path, file, { upsert: true });
    if (upErr) { toast.error(upErr.message); setUploading(false); return; }
    const { data } = supabase.storage.from('avatars').getPublicUrl(path);
    setValue('avatar_url', data.publicUrl);
    toast.success('Avatar uploaded');
    setUploading(false);
  };

  const onSubmit = async (values: FormValues) => {
    setSaving(true);
    const { error } = await updateProfile({ full_name: values.full_name, avatar_url: values.avatar_url || null });
    setSaving(false);
    if (error) toast.error(error); else toast.success('Profile updated');
  };

  const statsCards = [
    { label: 'Total Tasks', value: stats.total, icon: ListTodo, color: 'text-brand-600' },
    { label: 'Completed', value: stats.completed, icon: CheckCircle2, color: 'text-success-600' },
    { label: 'Pending', value: stats.pending, icon: Clock, color: 'text-amber-600' },
    { label: 'Productivity', value: stats.score, icon: TrendingUp, color: 'text-accent-600' },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-2xl font-bold flex items-center gap-2"><User size={24} /> Profile</h1>

      <div className="card p-6">
        <div className="flex flex-col md:flex-row gap-6 items-center md:items-start">
          <div className="relative">
            <div className="h-24 w-24 rounded-2xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center text-white text-3xl font-bold overflow-hidden">
              {avatarUrl ? <img src={avatarUrl} alt="" className="h-full w-full object-cover" /> : (profile?.full_name?.[0] ?? 'U').toUpperCase()}
            </div>
            <label className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full bg-white dark:bg-slate-800 shadow-md flex items-center justify-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700">
              <Upload size={14} />
              <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])} />
            </label>
          </div>
          <div className="flex-1 space-y-3 w-full">
            <div className="flex items-center gap-2 text-sm text-slate-500"><Mail size={14} /> {profile?.id ? 'Account email on file' : '—'}</div>
            <div className="flex items-center gap-2 text-sm text-slate-500"><Calendar size={14} /> Joined {profile ? formatDate(profile.created_at) : '—'}</div>
            <div className="flex items-center gap-2 text-sm text-slate-500"><LogIn size={14} /> Last login {profile?.last_login_at ? formatDate(profile.last_login_at, 'MMM d, yyyy HH:mm') : '—'}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statsCards.map((c, i) => (
          <motion.div key={c.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="card p-4">
            <c.icon className={c.color} size={20} />
            <p className="text-2xl font-bold mt-2">{c.value}</p>
            <p className="text-xs text-slate-500">{c.label}</p>
          </motion.div>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card p-6 space-y-4">
        <h2 className="font-semibold">Edit Profile</h2>
        <div>
          <label className="label">Full Name</label>
          <input className="input" {...register('full_name', { required: true })} />
        </div>
        <div>
          <label className="label">Avatar URL</label>
          <input className="input" placeholder="https://…" {...register('avatar_url')} />
        </div>
        <button type="submit" disabled={saving || uploading} className="btn-primary">
          <Save size={16} /> {saving ? 'Saving…' : 'Save changes'}
        </button>
      </form>
    </div>
  );
}
