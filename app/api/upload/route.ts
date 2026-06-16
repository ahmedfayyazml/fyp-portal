import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { generatePresignedUrl } from "@/lib/cloudinary";

export async function POST() {
  try {
    const session = await requireRole("student");
    const data = generatePresignedUrl(`fyp-portal/${session.user.id}`);
    
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
