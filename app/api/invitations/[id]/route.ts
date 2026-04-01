import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user) return new NextResponse("User not found", { status: 404 });

    const invitation = await prisma.invitation.findUnique({
      where: { id: params.id },
    });

    if (!invitation) return new NextResponse("Not found", { status: 404 });
    if (invitation.senderId !== user.id) return new NextResponse("Forbidden", { status: 403 });

    await prisma.invitation.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: "Invitation cancelled" });
  } catch (error) {
    console.error("[INVITATION_DELETE]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}
