import { requireRole } from "@/lib/auth";
import dbConnect from "@/lib/db";
import { Task } from "@/models/Task";
import { ProgressTimeline } from "@/components/ProgressTimeline";
import { SubmissionCard } from "@/components/SubmissionCard";
import { NotificationBell } from "@/components/NotificationBell";

export default async function StudentDashboard() {
  const session = await requireRole("student");
  await dbConnect();

  // Fetch tasks for the student
  const tasks = await Task.find({ assignedTo: session.user.id }).sort({ deadline: 1 }).lean();

  // Find current stage (from the first pending/in_progress/rejected task, or default)
  const activeTask = tasks.find(t => ["pending", "in_progress", "rejected"].includes(t.status));
  const currentStage = activeTask ? activeTask.stage : (tasks[tasks.length - 1]?.stage || "proposal");

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
            Welcome back, {session.user.name.split(' ')[0]} 👋
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            Here's what's happening with your project today.
          </p>
        </div>
        <NotificationBell />
      </div>

      {/* Progress Timeline */}
      <ProgressTimeline currentStage={currentStage} />

      {/* Task List */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Your Tasks</h2>
        </div>
        
        {tasks.length === 0 ? (
          <div className="text-center p-12 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800">
            <p className="text-slate-500">No tasks assigned yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tasks.map((task) => (
              <SubmissionCard key={task._id.toString()} task={{
                _id: task._id.toString(),
                title: task.title,
                stage: task.stage,
                deadline: task.deadline,
                priority: task.priority,
                status: task.status
              }} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
