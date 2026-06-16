import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import dbConnect from "@/lib/db";
import { Task } from "@/models/Task";

export async function PATCH(req: Request) {
  try {
    const session = await requireRole("supervisor");
    const body = await req.json();
    const { taskId, newStage } = body;

    if (!taskId || !newStage) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    await dbConnect();

    // Verify task exists and supervisor created it
    const task = await Task.findOne({ _id: taskId, createdBy: session.user.id });
    if (!task) {
      return NextResponse.json({ error: "Task not found or unauthorized" }, { status: 404 });
    }

    // Update the stage
    task.stage = newStage;
    await task.save();

    return NextResponse.json(task);
  } catch (error) {
    console.error("Kanban update error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
