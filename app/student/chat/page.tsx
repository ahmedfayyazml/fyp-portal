import { requireRole } from "@/lib/auth";
import dbConnect from "@/lib/db";
import { User } from "@/models/User";
import { ChatWindow } from "@/components/ChatWindow";

export default async function StudentChatPage() {
  const session = await requireRole("student");
  await dbConnect();

  // Find the student to get their supervisorId
  const student = await User.findById(session.user.id).lean();
  if (!student || !student.supervisorId) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold text-red-600">Error</h1>
        <p>No supervisor assigned to you yet.</p>
      </div>
    );
  }

  // Fetch supervisor details
  const supervisor = await User.findById(student.supervisorId).lean();
  if (!supervisor) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold text-red-600">Error</h1>
        <p>Supervisor not found.</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Chat with Supervisor</h1>
        <p className="text-slate-500 dark:text-slate-400">
          Discuss your project progress and ask questions directly.
        </p>
      </div>

      <ChatWindow 
        currentUserId={session.user.id} 
        otherUserId={supervisor._id.toString()} 
        otherUserName={supervisor.name} 
      />
    </div>
  );
}
