"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FileUploader } from "@/components/FileUploader";
import { Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";

interface SubmitFormClientProps {
  tasks: { _id: string; title: string }[];
}

export function SubmitFormClient({ tasks }: SubmitFormClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTaskId = searchParams.get("taskId") || (tasks.length > 0 ? tasks[0]._id : "");

  const [taskId, setTaskId] = useState(initialTaskId);
  const [comment, setComment] = useState("");
  const [fileData, setFileData] = useState<{ url: string; publicId: string; type: "pdf" | "video" | "image" | "doc" } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskId) return setError("Please select a task.");
    if (!fileData) return setError("Please upload a file first.");

    setIsSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId,
          comment,
          fileUrl: fileData.url,
          publicId: fileData.publicId,
          fileType: fileData.type,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to submit work");
      }

      router.push("/student/dashboard");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-8 space-y-8">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/student/dashboard" className="p-2 bg-white dark:bg-slate-900 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shadow-sm">
          <ArrowLeft className="w-5 h-5 text-slate-600 dark:text-slate-400" />
        </Link>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Submit Work</h1>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 shadow-sm border border-slate-100 dark:border-slate-800">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-4 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400 rounded-xl border border-red-100 dark:border-red-900/50">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Select Task
            </label>
            <select
              value={taskId}
              onChange={(e) => setTaskId(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
            >
              <option value="" disabled>Select a task...</option>
              {tasks.map((task) => (
                <option key={task._id} value={task._id}>{task.title}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              File Upload
            </label>
            <FileUploader 
              onSuccess={(url, publicId, type) => {
                setFileData({ url, publicId, type });
                setError(""); // Clear error if upload succeeds
              }}
              onError={(msg) => setError(msg)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Comments (Optional)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none resize-none"
              placeholder="Add any notes for your supervisor..."
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || !fileData}
            className="w-full py-4 px-8 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all shadow-lg shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Submit Assignment"}
          </button>
        </form>
      </div>
    </div>
  );
}
