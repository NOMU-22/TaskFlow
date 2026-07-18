import { useEffect, useState } from 'react';
import { useTasks } from './useTasks';
import { isOverdue, isDueToday, isDueTomorrow } from '../lib/utils';
import toast from 'react-hot-toast';

export function useReminders() {
  const { tasks } = useTasks();
  const [permission, setPermission] = useState<NotificationPermission>('default');

  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
      if (Notification.permission === 'default') Notification.requestPermission().then(setPermission);
    }
  }, []);

  useEffect(() => {
    if (!tasks.length) return;
    const overdueTasks = tasks.filter((t) => isOverdue(t));
    const todayTasks = tasks.filter((t) => isDueToday(t) && t.status !== 'completed');
    const tomorrowTasks = tasks.filter((t) => isDueTomorrow(t) && t.status !== 'completed');

    // Show browser notification for overdue
    if (permission === 'granted' && overdueTasks.length > 0) {
      try {
        new Notification('TaskFlow — Overdue reminders', {
          body: `${overdueTasks.length} task(s) overdue. Review them now.`,
          icon: '/favicon.svg',
        });
      } catch { /* ignore */ }
    }

    // Toast for today's tasks (once per session)
    if (todayTasks.length > 0) {
      const key = 'tf-today-shown';
      if (!sessionStorage.getItem(key)) {
        toast(`You have ${todayTasks.length} task(s) due today.`, { icon: '📅' });
        sessionStorage.setItem(key, '1');
      }
    }
    if (tomorrowTasks.length > 0) {
      const key = 'tf-tomorrow-shown';
      if (!sessionStorage.getItem(key)) {
        toast(`${tomorrowTasks.length} task(s) due tomorrow.`, { icon: '⏰' });
        sessionStorage.setItem(key, '1');
      }
    }
  }, [tasks, permission]);
}
