"use client";

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { formatDistanceToNow, isPast } from "date-fns";
import { Calendar, Clock, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { StudentDetailModal } from "./StudentDetailModal";
import { useRouter } from "next/navigation";

// --- Types ---
export type KanbanTask = {
  id: string;
  studentId: string;
  studentName: string;
  title: string;
  stage: string;
  deadline: Date;
  priority: "low" | "medium" | "high";
  status: "pending" | "in_progress" | "submitted" | "approved" | "rejected";
};

const STAGES = [
  { id: "proposal", title: "Proposal" },
  { id: "literature", title: "Literature" },
  { id: "methodology", title: "Methodology" },
  { id: "draft", title: "Draft" },
  { id: "revision", title: "Revision" },
  { id: "final", title: "Final" },
];

const PRIORITY_COLORS = {
  low: "bg-emerald-100 text-emerald-700",
  medium: "bg-amber-100 text-amber-700",
  high: "bg-red-100 text-red-700",
};

// --- Components ---

// Sortable Item wrapper
function SortableStudentCard({ task, onClick }: { task: KanbanTask; onClick: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { type: "Task", task },
  });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn("opacity-100", isDragging && "opacity-30")}
    >
      <StudentCard task={task} onClick={onClick} />
    </div>
  );
}

// The actual Card UI
function StudentCard({ task, onClick }: { task: KanbanTask; onClick?: () => void }) {
  const isOverdue = isPast(new Date(task.deadline)) && task.status !== "approved" && task.status !== "submitted";
  const initials = task.studentName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

  return (
    <div 
      onClick={onClick}
      className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 cursor-grab active:cursor-grabbing hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
    >
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold shadow-inner">
          {initials}
        </div>
        <div>
          <h4 className="font-semibold text-slate-900 dark:text-white leading-tight">{task.studentName}</h4>
          <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider", PRIORITY_COLORS[task.priority])}>
            {task.priority}
          </span>
        </div>
      </div>
      
      <p className="text-sm text-slate-700 dark:text-slate-300 font-medium mb-3 line-clamp-2">
        {task.title}
      </p>

      <div className="flex items-center justify-between mt-auto">
        <div className={cn(
          "flex items-center gap-1.5 text-xs font-semibold px-2 py-1 rounded-lg",
          isOverdue ? "text-red-600 bg-red-50 dark:bg-red-900/30 dark:text-red-400" : "text-slate-500 bg-slate-50 dark:bg-slate-900/50 dark:text-slate-400"
        )}>
          {isOverdue ? <AlertCircle className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
          {formatDistanceToNow(new Date(task.deadline))}
        </div>
        
        {task.status === "submitted" && (
          <div className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-pulse" title="New Submission" />
        )}
      </div>
    </div>
  );
}

// --- Main Board ---

export function KanbanBoard({ initialTasks }: { initialTasks: KanbanTask[] }) {
  const router = useRouter();
  const [tasks, setTasks] = useState<KanbanTask[]>(initialTasks);
  const [activeTask, setActiveTask] = useState<KanbanTask | null>(null);
  const [selectedTask, setSelectedTask] = useState<KanbanTask | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = tasks.find((t) => t.id === active.id);
    if (task) setActiveTask(task);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    const isActiveTask = active.data.current?.type === "Task";
    const isOverTask = over.data.current?.type === "Task";
    const isOverColumn = over.data.current?.type === "Column";

    if (!isActiveTask) return;

    // Dropping a task over another task
    if (isActiveTask && isOverTask) {
      setTasks((tasks) => {
        const activeIndex = tasks.findIndex((t) => t.id === activeId);
        const overIndex = tasks.findIndex((t) => t.id === overId);
        
        if (tasks[activeIndex].stage !== tasks[overIndex].stage) {
          tasks[activeIndex].stage = tasks[overIndex].stage;
          return arrayMove(tasks, activeIndex, overIndex);
        }
        return arrayMove(tasks, activeIndex, overIndex);
      });
    }

    // Dropping a task over an empty column
    if (isActiveTask && isOverColumn) {
      setTasks((tasks) => {
        const activeIndex = tasks.findIndex((t) => t.id === activeId);
        tasks[activeIndex].stage = overId as string;
        return arrayMove(tasks, activeIndex, activeIndex);
      });
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    const task = tasks.find((t) => t.id === activeId);
    if (!task) return;

    const targetStage = over.data.current?.type === "Column" ? overId : tasks.find((t) => t.id === overId)?.stage;
    
    if (targetStage && task.stage !== targetStage) {
      // Optimistic update already happened in dragOver, but let's confirm with API
      try {
        await fetch("/api/kanban", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ taskId: task.id, newStage: targetStage }),
        });
      } catch (err) {
        console.error("Failed to update task stage", err);
        // Rollback logic could go here
      }
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-6 overflow-x-auto pb-8 snap-x">
        {STAGES.map((stage) => {
          const stageTasks = tasks.filter((t) => t.stage === stage.id);
          return (
            <KanbanColumn key={stage.id} stage={stage} tasks={stageTasks} />
          );
        })}
      </div>

      <DragOverlay>
        {activeTask ? <StudentCard task={activeTask} /> : null}
      </DragOverlay>

      {selectedTask && (
        <StudentDetailModal 
          task={selectedTask} 
          onClose={() => setSelectedTask(null)} 
          onUpdate={() => {
            setSelectedTask(null);
            router.refresh();
          }}
        />
      )}
    </DndContext>
  );
}

// Column Component
import { useDroppable } from "@dnd-kit/core";

function KanbanColumn({ stage, tasks }: { stage: { id: string; title: string }; tasks: KanbanTask[] }) {
  const { setNodeRef } = useDroppable({
    id: stage.id,
    data: { type: "Column", stage },
  });

  return (
    <div className="flex-shrink-0 w-80 bg-slate-100/50 dark:bg-slate-900/50 rounded-3xl p-4 flex flex-col snap-start border border-slate-200/50 dark:border-slate-800/50">
      <div className="flex items-center justify-between mb-4 px-2">
        <h3 className="font-bold text-slate-700 dark:text-slate-300">{stage.title}</h3>
        <span className="bg-white dark:bg-slate-800 text-slate-500 text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
          {tasks.length}
        </span>
      </div>

      <div ref={setNodeRef} className="flex-1 flex flex-col gap-4 min-h-[200px]">
        <SortableContext items={tasks.map(t => t.id)}>
          {tasks.map((task) => (
            <SortableStudentCard 
              key={task.id} 
              task={task} 
              onClick={() => setSelectedTask(task)} 
            />
          ))}
        </SortableContext>
      </div>
    </div>
  );
}
