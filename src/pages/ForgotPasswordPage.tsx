import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Mail, ArrowRight, Send } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { AuthShell } from '../components/layout/AuthShell';

interface FormValues { email: string }

export function ForgotPasswordPage() {
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>();

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setSubmitting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setSent(true);
    toast.success('Reset link sent');
  };

  return (
    <AuthShell
      title="Forgot password"
      subtitle="We'll email you a secure reset link"
      footer={
        <p className="text-sm text-slate-500">
          Remember it?{' '}
          <Link to="/login" className="text-brand-600 font-medium hover:underline">Back to login</Link>
        </p>
      }
    >
      {sent ? (
        <div className="text-center py-6 space-y-3">
          <div className="h-12 w-12 rounded-2xl bg-success-100 dark:bg-success-950 mx-auto flex items-center justify-center">
            <Send className="text-success-600" size={22} />
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Check your inbox for a password reset link.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="email"
                className="input pl-10"
                placeholder="you@example.com"
                {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' } })}
              />
            </div>
            {errors.email && <p className="text-xs text-error-500 mt-1">{errors.email.message}</p>}
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Sending…' : <>Send reset link <ArrowRight size={16} /></>}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
