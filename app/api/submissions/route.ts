import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import dbConnect from "@/lib/db";
import { Submission } from "@/models/Submission";
import { Task } from "@/models/Task";

export async function POST(req: Request) {
  try {
    const session = await requireRole("student");
    const body = await req.json();
    const { taskId, fileUrl, fileType, publicId, comment } = body;

    if (!taskId || !fileUrl || !publicId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    await dbConnect();

    // Verify task exists and belongs to student
    const task = await Task.findOne({ _id: taskId, assignedTo: session.user.id });
    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    // Create submission
    const submission = await Submission.create({
      taskId,
      studentId: session.user.id,
      fileUrl,
      fileType,
      publicId,
      comment,
    });

    // Update task status
    task.status = "submitted";
    await task.save();

    return NextResponse.json(submission, { status: 201 });
  } catch (error) {
    console.error("Submission error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
