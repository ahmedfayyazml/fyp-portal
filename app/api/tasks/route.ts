import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import dbConnect from "@/lib/db";
import { Task } from "@/models/Task";

export async function POST(req: Request) {
  try {
    const session = await requireRole("supervisor");
    const body = await req.json();
    const { title, description, assignedTo, stage, deadline, priority } = body;

    if (!title || !description || !assignedTo || !stage || !deadline || !priority) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    await dbConnect();

    const task = await Task.create({
      title,
      description,
      assignedTo,
      createdBy: session.user.id,
      stage,
      deadline: new Date(deadline),
      priority,
      status: "pending",
    });

    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    console.error("Task creation error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
