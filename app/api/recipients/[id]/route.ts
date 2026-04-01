import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user) return new NextResponse("User not found", { status: 404 });

    const recipient = await prisma.recipient.findUnique({
      where: { id: params.id },
      include: {
        carePlans: { include: { tasks: true } },
        careTeams: { include: { caregiver: { select: { id: true, name: true, image: true, email: true } } } },
        appointments: { take: 5, orderBy: { scheduledAt: "desc" }, include: { caregiver: { select: { name: true, image: true } } } },
        careNotes: { take: 10, orderBy: { createdAt: "desc" }, include: { caregiver: { select: { name: true, image: true } } } },
      },
    });

    if (!recipient) return new NextResponse("Not found", { status: 404 });
    if (recipient.guardianId !== user.id) return new NextResponse("Forbidden", { status: 403 });

    return NextResponse.json(recipient);
  } catch (error) {
    return new NextResponse("Internal error", { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user) return new NextResponse("User not found", { status: 404 });

    const body = await req.json();

    const recipient = await prisma.recipient.findUnique({ where: { id: params.id } });
    if (!recipient) return new NextResponse("Not found", { status: 404 });
    if (recipient.guardianId !== user.id) return new NextResponse("Forbidden", { status: 403 });

    const updated = await prisma.recipient.update({
      where: { id: params.id },
      data: {
        ...body,
        dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : recipient.dateOfBirth,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    return new NextResponse("Internal error", { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user) return new NextResponse("User not found", { status: 404 });

    const recipient = await prisma.recipient.findUnique({ where: { id: params.id } });
    if (!recipient) return new NextResponse("Not found", { status: 404 });
    if (recipient.guardianId !== user.id) return new NextResponse("Forbidden", { status: 403 });

    await prisma.recipient.delete({ where: { id: params.id } });

    return NextResponse.json({ message: "Recipient removed" });
  } catch (error) {
    return new NextResponse("Internal error", { status: 500 });
  }
}
