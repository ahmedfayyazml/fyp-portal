import { requireRole } from "@/lib/auth";
import dbConnect from "@/lib/db";
import { User } from "@/models/User";
import { ChatWindow } from "@/components/ChatWindow";

export default async function SupervisorChatPage({ params }: { params: { studentId: string } }) {
  const session = await requireRole("supervisor");
  await dbConnect();

  const student = await User.findOne({ _id: params.studentId, supervisorId: session.user.id }).lean();
  
  if (!student) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold text-red-600">Error</h1>
        <p>Student not found or not assigned to you.</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto h-full flex flex-col">
      <div className="mb-8 flex-shrink-0">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Chat with {student.name}</h1>
        <p className="text-slate-500 dark:text-slate-400">
          Provide guidance and answer questions directly.
        </p>
      </div>

      <div className="flex-1 overflow-hidden">
        <ChatWindow 
          currentUserId={session.user.id} 
          otherUserId={student._id.toString()} 
          otherUserName={student.name} 
        />
      </div>
    </div>
  );
}
