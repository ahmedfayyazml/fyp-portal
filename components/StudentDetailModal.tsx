"use client";

import { useState } from "react";
import { X, CheckCircle, XCircle, Send, Calendar } from "lucide-react";
import { KanbanTask } from "./KanbanBoard";
import { ChatWindow } from "./ChatWindow";
import { useSession } from "next-auth/react";
import { cn } from "@/lib/utils";

interface StudentDetailModalProps {
  task: KanbanTask;
  onClose: () => void;
  onUpdate: () => void;
}

export function StudentDetailModal({ task, onClose, onUpdate }: StudentDetailModalProps) {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState<"details" | "chat">("details");
  const [feedback, setFeedback] = useState("");
  const [deadline, setDeadline] = useState(new Date(task.deadline).toISOString().split('T')[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleUpdate = async (statusUpdate?: string) => {
    setIsSubmitting(true);
    try {
      const payload: Record<string, string> = {};
      if (feedback) payload.supervisorFeedback = feedback;
      if (statusUpdate) payload.status = statusUpdate;
      if (deadline !== new Date(task.deadline).toISOString().split('T')[0]) {
        payload.deadline = new Date(deadline).toISOString();
      }

      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        onUpdate();
        onClose();
      }
    } catch (err) {
      console.error("Failed to update task", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-sm">
      <div className="w-full max-w-md h-full bg-white dark:bg-slate-900 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300 border-l border-slate-200 dark:border-slate-800">
        
        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Task Details</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="flex border-b border-slate-100 dark:border-slate-800">
          <button 
            onClick={() => setActiveTab("details")}
            className={cn("flex-1 py-3 text-sm font-semibold border-b-2 transition-colors", activeTab === "details" ? "border-blue-600 text-blue-600 dark:text-blue-400" : "border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300")}
          >
            Task Details
          </button>
          <button 
            onClick={() => setActiveTab("chat")}
            className={cn("flex-1 py-3 text-sm font-semibold border-b-2 transition-colors", activeTab === "chat" ? "border-blue-600 text-blue-600 dark:text-blue-400" : "border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300")}
          >
            Chat
          </button>
        </div>

        <div className="flex-1 overflow-hidden flex flex-col">
          {activeTab === "details" ? (
            <>
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div>
                  <p className="text-sm text-slate-500 mb-1">Student</p>
                  <p className="font-semibold text-slate-900 dark:text-white">{task.studentName}</p>
                </div>
                
                <div>
                  <p className="text-sm text-slate-500 mb-1">Task Title</p>
                  <p className="font-medium text-slate-900 dark:text-white">{task.title}</p>
                </div>

                <div>
                  <p className="text-sm text-slate-500 mb-2">Deadline</p>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <input 
                      type="date"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm text-slate-900 dark:text-white outline-none"
                    />
                  </div>
                </div>

                <div>
                  <p className="text-sm text-slate-500 mb-2">Provide Feedback</p>
                  <textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    rows={4}
                    placeholder="Leave feedback for the student..."
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white outline-none resize-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <button
                    onClick={() => handleUpdate("approved")}
                    disabled={isSubmitting}
                    className="flex items-center justify-center gap-2 py-2.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 dark:bg-emerald-900/30 dark:hover:bg-emerald-900/50 dark:text-emerald-400 font-semibold rounded-xl transition-colors disabled:opacity-50"
                  >
                    <CheckCircle className="w-4 h-4" /> Approve
                  </button>
                  <button
                    onClick={() => handleUpdate("rejected")}
                    disabled={isSubmitting}
                    className="flex items-center justify-center gap-2 py-2.5 bg-red-100 hover:bg-red-200 text-red-700 dark:bg-red-900/30 dark:hover:bg-red-900/50 dark:text-red-400 font-semibold rounded-xl transition-colors disabled:opacity-50"
                  >
                    <XCircle className="w-4 h-4" /> Reject
                  </button>
                </div>
                <button
                  onClick={() => handleUpdate()}
                  disabled={isSubmitting || !feedback}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors disabled:opacity-50"
                >
                  <Send className="w-4 h-4" /> Send Feedback & Update
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 overflow-hidden">
              {session?.user && (
                <ChatWindow 
                  currentUserId={session.user.id} 
                  otherUserId={task.studentId} 
                  otherUserName={task.studentName} 
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
