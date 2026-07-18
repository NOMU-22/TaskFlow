import { useMemo, useState } from 'react';
import {
  DndContext, DragOverlay, PointerSensor, useSensor, useSensors,
  type DragEndEvent, type DragStartEvent, closestCorners,
} from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import { KanbanSquare, GripVertical, Plus } from 'lucide-react';
import { useTasks } from '../hooks/useTasks';
import type { Task, TaskStatus } from '../types';
import { PriorityBadge } from '../components/ui/Badges';
import { TaskFormModal } from '../components/TaskFormModal';
import { relativeDueLabel, isOverdue, cn } from '../lib/utils';
import toast from 'react-hot-toast';

const COLUMNS: { id: TaskStatus; title: string; color: string }[] = [
  { id: 'pending', title: 'To Do', color: 'from-slate-400 to-slate-500' },
  { id: 'in_progress', title: 'In Progress', color: 'from-brand-500 to-brand-600' },
  { id: 'completed', title: 'Completed', color: 'from-emerald-500 to-emerald-600' },
  { id: 'archived', title: 'Archived', color: 'from-zinc-400 to-zinc-500' },
];

function SortableCard({ task, onDrag }: { task: Task; onDrag?: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };
  const overdue = isOverdue(task);
  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onPointerDown={onDrag}
      className="card p-3 cursor-grab active:cursor-grabbing touch-none"
    >
      <div className="flex items-start gap-2">
        <GripVertical size={14} className="text-slate-300 mt-0.5 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium leading-snug">{task.title}</p>
          {task.due_date && (
            <p className={cn('text-xs mt-1', overdue ? 'text-rose-500' : 'text-slate-500')}>
              {relativeDueLabel(task.due_date)}
            </p>
          )}
          <div className="flex items-center gap-1.5 mt-2">
            <PriorityBadge priority={task.priority} />
            <span className="chip bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">{task.category}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function KanbanPage() {
  const { tasks, loading, updateTask, setStatus, createTask } = useTasks();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const columns = useMemo(() => {
    const map: Record<TaskStatus, Task[]> = { pending: [], in_progress: [], completed: [], archived: [] };
    tasks.forEach((t) => map[t.status].push(t));
    return map;
  }, [tasks]);

  const activeTask = tasks.find((t) => t.id === activeId) ?? null;

  const onDragStart = (e: DragStartEvent) => setActiveId(e.active.id as string);

  const onDragEnd = async (e: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = e;
    if (!over) return;
    const activeTask = tasks.find((t) => t.id === active.id);
    if (!activeTask) return;

    // Determine target column: over.id could be a task id or a column id
    const overId = over.id as string;
    const targetColumn = COLUMNS.find((c) => c.id === overId)?.id;
    const overTask = tasks.find((t) => t.id === overId);

    let newStatus = activeTask.status;
    if (targetColumn) {
      newStatus = targetColumn;
    } else if (overTask) {
      newStatus = overTask.status;
    }

    if (newStatus !== activeTask.status) {
      await setStatus(activeTask.id, newStatus);
      toast.success(`Moved to ${newStatus.replace('_', ' ')}`);
    }

    // Reorder within column via sort_order
    if (overTask && overTask.status === newStatus) {
      const colTasks = columns[newStatus];
      const oldIndex = colTasks.findIndex((t) => t.id === activeTask.id);
      const newIndex = colTasks.findIndex((t) => t.id === overTask.id);
      const reordered = arrayMove(colTasks, oldIndex, newIndex);
      reordered.forEach((t, idx) => {
        if (t.sort_order !== idx) updateTask(t.id, { sort_order: idx });
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><KanbanSquare size={24} /> Kanban Board</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Drag tasks between columns to update status.</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary"><Plus size={16} /> New Task</button>
      </div>

      {loading ? (
        <div className="text-sm text-slate-500">Loading board…</div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={onDragStart} onDragEnd={onDragEnd}>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {COLUMNS.map((col) => (
              <div
                key={col.id}
                className="rounded-2xl bg-slate-100/60 dark:bg-slate-900/60 p-3 min-h-[200px]"
              >
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center gap-2">
                    <div className={`h-2.5 w-2.5 rounded-full bg-gradient-to-br ${col.color}`} />
                    <h3 className="font-semibold text-sm">{col.title}</h3>
                  </div>
                  <span className="text-xs text-slate-400">{columns[col.id].length}</span>
                </div>
                <SortableContext items={columns[col.id].map((t) => t.id)} strategy={verticalListSortingStrategy}>
                  <div className="space-y-2 min-h-[60px]">
                    {columns[col.id].map((t) => (
                      <SortableCard key={t.id} task={t} />
                    ))}
                    {columns[col.id].length === 0 && (
                      <div className="text-xs text-slate-400 text-center py-6 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                        Drop tasks here
                      </div>
                    )}
                  </div>
                </SortableContext>
              </div>
            ))}
          </div>

          <DragOverlay>
            {activeTask ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-3 shadow-lg rotate-2 cursor-grabbing">
                <p className="text-sm font-medium">{activeTask.title}</p>
                <div className="flex items-center gap-1.5 mt-2">
                  <PriorityBadge priority={activeTask.priority} />
                </div>
              </motion.div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

      <TaskFormModal open={modalOpen} onClose={() => setModalOpen(false)} onSubmit={async (p) => { await createTask(p); }} />
    </div>
  );
}
