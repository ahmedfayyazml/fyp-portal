import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import { Message } from "@/models/Message";
import { requireRole } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { senderId, receiverId, content } = body;
    const internalKey = req.headers.get("x-internal-api-key");

    // Allow internal requests from Socket server OR authenticated users
    if (internalKey !== process.env.NEXT_INTERNAL_API_KEY) {
      // If not internal, ensure user is authenticated
      const session = await requireRole("student").catch(() => requireRole("supervisor"));
      if (!session || session.user.id !== senderId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    if (!senderId || !receiverId || !content) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    await dbConnect();

    const message = await Message.create({
      senderId,
      receiverId,
      content,
      read: false,
    });

    return NextResponse.json(message, { status: 201 });
  } catch (error) {
    console.error("Message creation error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const user1 = searchParams.get("user1");
    const user2 = searchParams.get("user2");

    if (!user1 || !user2) {
      return NextResponse.json({ error: "Missing user parameters" }, { status: 400 });
    }

    // Auth check - ensure the requesting user is one of the participants
    let session;
    try {
      session = await requireRole("student");
    } catch {
      session = await requireRole("supervisor");
    }

    if (session.user.id !== user1 && session.user.id !== user2) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const messages = await Message.find({
      $or: [
        { senderId: user1, receiverId: user2 },
        { senderId: user2, receiverId: user1 },
      ],
    }).sort({ createdAt: 1 }).lean();

    return NextResponse.json(messages);
  } catch (error) {
    console.error("Fetch messages error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
