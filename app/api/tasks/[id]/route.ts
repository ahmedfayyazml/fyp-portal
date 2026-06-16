import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import dbConnect from "@/lib/db";
import { Task } from "@/models/Task";
import { Notification } from "@/models/Notification";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await requireRole("supervisor");
    const body = await req.json();
    const { status, supervisorFeedback, deadline } = body;
    const { id } = params;

    await dbConnect();

    const task = await Task.findOne({ _id: id, createdBy: session.user.id });
    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    if (status) task.status = status;
    if (supervisorFeedback) task.supervisorFeedback = supervisorFeedback;
    if (deadline) task.deadline = new Date(deadline);

    await task.save();

    // Create notification if feedback or approval/rejection is provided
    if (status || supervisorFeedback) {
      let type: "feedback" | "approval" | "rejection" = "feedback";
      if (status === "approved") type = "approval";
      if (status === "rejected") type = "rejection";

      await Notification.create({
        userId: task.assignedTo,
        type,
        message: `Your task "${task.title}" has been updated by your supervisor.`,
        relatedId: task._id,
      });
    }

    return NextResponse.json(task);
  } catch (error) {
    console.error("Task update error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
