import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import dbConnect from "@/lib/db";
import { Notification } from "@/models/Notification";

export async function GET() {
  try {
    const session = await requireRole("student").catch(() => requireRole("supervisor"));
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await dbConnect();

    const notifications = await Notification.find({ userId: session.user.id })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    return NextResponse.json(notifications);
  } catch (error) {
    console.error("Notifications fetch error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH() {
  try {
    const session = await requireRole("student").catch(() => requireRole("supervisor"));
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await dbConnect();

    // Mark all as read
    await Notification.updateMany(
      { userId: session.user.id, read: false },
      { $set: { read: true } }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Notifications mark read error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
