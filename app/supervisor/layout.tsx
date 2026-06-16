import { requireRole } from "@/lib/auth";
import Link from "next/link";
import { LayoutDashboard, MessageSquare } from "lucide-react";
import { SignOutButton } from "@/components/SignOutButton";

export default async function SupervisorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireRole("supervisor");

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-teal-600">
            Supervisor Portal
          </h2>
          <p className="text-sm text-slate-500 mt-1 truncate">Dr. {session.user?.name}</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <Link href="/supervisor/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 font-medium transition-colors">
            <LayoutDashboard className="w-5 h-5" />
            Kanban Board
          </Link>
          {/* Note: The chat for supervisor is usually in the modal or a separate page, adding link here for quick access if needed */}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800">
          <SignOutButton />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
