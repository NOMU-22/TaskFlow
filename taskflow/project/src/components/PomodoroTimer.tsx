import { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Coffee } from 'lucide-react';
import toast from 'react-hot-toast';

const FOCUS_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

export function PomodoroTimer() {
  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  const [seconds, setSeconds] = useState(FOCUS_SECONDS);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = window.setInterval(() => {
        setSeconds((s) => {
          if (s <= 1) {
            window.clearInterval(intervalRef.current!);
            setRunning(false);
            const next = mode === 'focus' ? 'break' : 'focus';
            setMode(next);
            toast.success(mode === 'focus' ? 'Focus complete! Take a break.' : 'Break over. Back to focus!');
            return next === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS;
          }
          return s - 1;
        });
      }, 1000);
    }
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [running, mode]);

  const reset = () => {
    setRunning(false);
    setSeconds(mode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS);
  };

  const switchMode = (m: 'focus' | 'break') => {
    setRunning(false);
    setMode(m);
    setSeconds(m === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS);
  };

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex gap-2 text-xs">
        <button
          onClick={() => switchMode('focus')}
          className={`chip ${mode === 'focus' ? 'bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-300' : 'bg-slate-100 text-slate-500 dark:bg-slate-800'}`}
        >
          Focus 25:00
        </button>
        <button
          onClick={() => switchMode('break')}
          className={`chip ${mode === 'break' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-slate-100 text-slate-500 dark:bg-slate-800'}`}
        >
          <Coffee size={12} /> Break 5:00
        </button>
      </div>

      <div className={`text-5xl font-bold tabular-nums ${mode === 'focus' ? 'text-brand-600 dark:text-brand-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
        {mm}:{ss}
      </div>

      <div className="flex gap-2">
        <button onClick={() => setRunning((r) => !r)} className="btn-primary">
          {running ? <><Pause size={16} /> Pause</> : <><Play size={16} /> Start</>}
        </button>
        <button onClick={reset} className="btn-ghost">
          <RotateCcw size={16} /> Reset
        </button>
      </div>
    </div>
  );
}
