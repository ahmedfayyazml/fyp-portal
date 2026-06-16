import { requireRole } from "@/lib/auth";
import dbConnect from "@/lib/db";
import { Task } from "@/models/Task";
import { SubmitFormClient } from "./SubmitFormClient";

export default async function SubmitPage() {
  const session = await requireRole("student");
  await dbConnect();
  
  // Fetch only active tasks
  const tasks = await Task.find({ 
    assignedTo: session.user.id, 
    status: { $in: ["pending", "in_progress", "rejected"] } 
  }).lean();

  const formattedTasks = tasks.map(t => ({ 
    _id: t._id.toString(), 
    title: t.title 
  }));

  return <SubmitFormClient tasks={formattedTasks} />;
}
