import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user) return new NextResponse("User not found", { status: 404 });

    // 1. Get all messages where user is sender or receiver
    const allMessages = await prisma.message.findMany({
      where: {
        OR: [{ senderId: user.id }, { receiverId: user.id }],
      },
      orderBy: { createdAt: "desc" },
      include: {
        sender: { select: { id: true, name: true, avatarUrl: true, role: true } },
        receiver: { select: { id: true, name: true, avatarUrl: true, role: true } },
      },
    });

    // 2. Map to unique conversations
    const conversationMap = new Map<string, any>();

    for (const msg of allMessages) {
      const partner = msg.senderId === user.id ? msg.receiver : msg.sender;
      if (!conversationMap.has(partner.id)) {
        // Calculate unread count for this partner
        const unreadCount = await prisma.message.count({
          where: {
            senderId: partner.id,
            receiverId: user.id,
            isRead: false,
          },
        });

        conversationMap.set(partner.id, {
          userId: partner.id,
          name: partner.name,
          avatarUrl: partner.avatarUrl,
          role: partner.role,
          lastMessage: msg.content.length > 50 ? msg.content.substring(0, 50) + "..." : msg.content,
          lastMessageAt: msg.createdAt,
          unreadCount,
        });
      }
    }

    return NextResponse.json(Array.from(conversationMap.values()));
  } catch (error) {
    console.error("[CONVERSATIONS_GET]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}
