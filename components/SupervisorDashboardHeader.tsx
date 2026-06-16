"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { CreateTaskModal } from "./CreateTaskModal";

export function SupervisorDashboardHeader({ students }: { students: { _id: string; name: string }[] }) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Project Board</h1>
          <p className="text-slate-500 dark:text-slate-400">
            Manage your students' progress and upcoming deadlines.
          </p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all shadow-lg shadow-blue-600/20"
        >
          <Plus className="w-5 h-5" />
          Create Task
        </button>
      </div>

      {isModalOpen && (
        <CreateTaskModal students={students} onClose={() => setIsModalOpen(false)} />
      )}
    </>
  );
}
