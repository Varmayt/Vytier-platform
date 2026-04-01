import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher";
import { NextResponse } from "next/server";
import { z } from "zod";

const messageSchema = z.object({
  receiverId: z.string().min(1),
  content: z.string().min(1).max(2000),
});

export async function GET(req: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user) return new NextResponse("User not found", { status: 404 });

    const { searchParams } = new URL(req.url);
    const withUserId = searchParams.get("withUserId");
    if (!withUserId) return NextResponse.json({ error: "withUserId required" }, { status: 400 });

    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: user.id, receiverId: withUserId },
          { senderId: withUserId, receiverId: user.id },
        ],
      },
      orderBy: { createdAt: "asc" },
    });

    // Mark as read
    await prisma.message.updateMany({
      where: {
        senderId: withUserId,
        receiverId: user.id,
        isRead: false
      },
      data: { isRead: true }
    });

    return NextResponse.json(messages);
  } catch (error) {
    console.error("[MESSAGES_GET]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user) return new NextResponse("User not found", { status: 404 });

    const body = await req.json();
    const result = messageSchema.safeParse(body);
    if (!result.success) return NextResponse.json(result.error.format(), { status: 400 });

    const { receiverId, content } = result.data;
    const receiver = await prisma.user.findUnique({ where: { id: receiverId } });
    if (!receiver) return new NextResponse("Receiver not found", { status: 404 });

    // Role check: Only Guardian <-> Caregiver allowed
    const isAllowed = (user.role === "GUARDIAN" && receiver.role === "CAREGIVER") || 
                      (user.role === "CAREGIVER" && receiver.role === "GUARDIAN");
    
    if (!isAllowed) return NextResponse.json({ error: "Only Guardian-Caregiver signals allowed" }, { status: 403 });

    const message = await prisma.message.create({
      data: {
        senderId: user.id,
        receiverId,
        content,
      },
      include: {
        sender: { select: { name: true, avatarUrl: true } }
      }
    });

    // Pusher real-time
    const sortedIds = [user.id, receiverId].sort().join("-");
    await pusherServer.trigger(`private-chat-${sortedIds}`, "new-message", message);

    return NextResponse.json(message, { status: 201 });
  } catch (error) {
    console.error("[MESSAGES_POST]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}
