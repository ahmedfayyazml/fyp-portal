import { requireRole } from "@/lib/auth";
import dbConnect from "@/lib/db";
import { Task } from "@/models/Task";
import { User } from "@/models/User";
import { KanbanBoard, KanbanTask } from "@/components/KanbanBoard";
import { SupervisorDashboardHeader } from "@/components/SupervisorDashboardHeader";
import { formatDistanceToNow } from "date-fns";
import { AlertTriangle } from "lucide-react";

export default async function SupervisorDashboard() {
  const session = await requireRole("supervisor");
  await dbConnect();

  const students = await User.find({ supervisorId: session.user.id, role: "student" }).lean();
  const studentMap = new Map(students.map(s => [s._id.toString(), s.name]));

  const studentIds = students.map(s => s._id);
  const tasks = await Task.find({ 
    assignedTo: { $in: studentIds },
    status: { $in: ["pending", "in_progress", "submitted", "rejected"] } 
  }).sort({ deadline: 1 }).lean();

  const formattedTasks: KanbanTask[] = tasks.map(t => ({
    id: t._id.toString(),
    studentId: t.assignedTo.toString(),
    studentName: studentMap.get(t.assignedTo.toString()) || "Unknown Student",
    title: t.title,
    stage: t.stage,
    deadline: t.deadline,
    priority: t.priority,
    status: t.status,
  }));

  const formattedStudents = students.map(s => ({ _id: s._id.toString(), name: s.name }));

  // Tasks due within 7 days
  const upcomingDeadlines = formattedTasks.filter(t => {
    const daysLeft = (new Date(t.deadline).getTime() - new Date().getTime()) / (1000 * 3600 * 24);
    return daysLeft <= 7 && daysLeft >= -7; // Show recently overdue or upcoming
  });

  return (
    <div className="p-8 h-full flex flex-col min-w-0">
      <SupervisorDashboardHeader students={formattedStudents} />

      <div className="flex-1 flex gap-8 overflow-hidden">
        {/* Kanban Board */}
        <div className="flex-1 overflow-hidden">
          <KanbanBoard initialTasks={formattedTasks} />
        </div>

        {/* Deadline Alerts Sidebar */}
        <div className="w-80 flex-shrink-0 flex flex-col">
          <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-900/50 rounded-3xl p-6 flex-1 overflow-y-auto">
            <div className="flex items-center gap-2 mb-6">
              <AlertTriangle className="w-6 h-6 text-amber-600 dark:text-amber-500" />
              <h3 className="text-lg font-bold text-amber-900 dark:text-amber-500">Deadline Alerts</h3>
            </div>
            
            <div className="space-y-4">
              {upcomingDeadlines.length === 0 ? (
                <p className="text-sm text-amber-700/70 dark:text-amber-500/70">No immediate deadlines approaching.</p>
              ) : (
                upcomingDeadlines.map(task => (
                  <div key={task.id} className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-amber-100 dark:border-amber-900/30">
                    <p className="font-semibold text-slate-900 dark:text-white text-sm mb-1">{task.studentName}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mb-2 line-clamp-1">{task.title}</p>
                    <p className="text-xs font-bold text-amber-600 dark:text-amber-500">
                      Due {formatDistanceToNow(new Date(task.deadline), { addSuffix: true })}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
