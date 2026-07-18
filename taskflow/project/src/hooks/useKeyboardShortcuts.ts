import { useEffect, useRef } from 'react';
import toast from 'react-hot-toast';

interface Shortcut {
  key: string;
  ctrl?: boolean;
  meta?: boolean;
  handler: () => void;
  description: string;
}

export function useKeyboardShortcuts(shortcuts: Shortcut[]) {
  const ref = useRef(shortcuts);
  ref.current = shortcuts;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Ignore typing in inputs
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      for (const s of ref.current) {
        const ctrlMatch = s.ctrl || s.meta ? (e.ctrlKey || e.metaKey) : !(e.ctrlKey || e.metaKey);
        if (ctrlMatch && e.key.toLowerCase() === s.key.toLowerCase()) {
          e.preventDefault();
          s.handler();
          return;
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}

export function showShortcutsToast() {
  toast(
    'Shortcuts: N=new • /=search • D=dashboard • T=tasks • K=kanban • C=calendar • F=focus • P=profile',
    { duration: 5000 }
  );
}
