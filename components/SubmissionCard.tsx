import Link from "next/link";
import { formatDistanceToNow, isPast } from "date-fns";
import { Calendar, Clock, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface SubmissionCardProps {
  task: {
    _id: string;
    title: string;
    stage: string;
    deadline: Date;
    priority: "low" | "medium" | "high";
    status: "pending" | "in_progress" | "submitted" | "approved" | "rejected";
  };
}

const PRIORITY_COLORS = {
  low: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
  medium: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800",
  high: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800",
};

const STATUS_COLORS = {
  pending: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  in_progress: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  submitted: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  approved: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  rejected: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

export function SubmissionCard({ task }: SubmissionCardProps) {
  const isOverdue = isPast(new Date(task.deadline)) && task.status !== "approved" && task.status !== "submitted";
  const timeText = isOverdue 
    ? `Overdue by ${formatDistanceToNow(new Date(task.deadline))}` 
    : `${formatDistanceToNow(new Date(task.deadline))} left`;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 transition-all hover:shadow-md hover:border-blue-200 dark:hover:border-blue-900/50 group">
      <div className="flex justify-between items-start mb-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-medium border", PRIORITY_COLORS[task.priority])}>
              {task.priority.toUpperCase()}
            </span>
            <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-medium", STATUS_COLORS[task.status])}>
              {task.status.replace("_", " ").toUpperCase()}
            </span>
          </div>
          <h4 className="text-xl font-bold text-slate-900 dark:text-white">{task.title}</h4>
        </div>
        
        <div className={cn(
          "flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800",
          isOverdue ? "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20" : "text-slate-600 dark:text-slate-400"
        )}>
          {isOverdue ? <AlertCircle className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
          {timeText}
        </div>
      </div>

      <div className="flex items-center gap-4 mt-6">
        <Link 
          href={`/student/submit?taskId=${task._id}`}
          className="flex-1 text-center py-2.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-semibold rounded-xl hover:bg-blue-600 hover:text-white dark:hover:bg-blue-600 transition-colors"
        >
          Submit Work
        </Link>
      </div>
    </div>
  );
}
