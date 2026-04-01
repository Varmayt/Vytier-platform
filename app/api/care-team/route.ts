import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function DELETE(req: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user || user.role !== "GUARDIAN") return new NextResponse("Forbidden", { status: 403 });

    const { searchParams } = new URL(req.url);
    const recipientId = searchParams.get("recipientId");
    const caregiverId = searchParams.get("caregiverId");

    if (!recipientId || !caregiverId) {
      return NextResponse.json({ error: "IDs required" }, { status: 400 });
    }

    // Access Check: recipient must belong to current guardian
    const recipient = await prisma.recipient.findUnique({
      where: { id: recipientId },
    });

    if (!recipient || recipient.guardianId !== user.id) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    await prisma.careTeam.delete({
      where: {
        recipientId_caregiverId: {
          recipientId,
          caregiverId,
        },
      },
    });

    return NextResponse.json({ message: "Caregiver removed from team" });
  } catch (error) {
    console.error("[CARE_TEAM_DELETE]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}
