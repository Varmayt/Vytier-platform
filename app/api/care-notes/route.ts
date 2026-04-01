import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { sendNotification } from "@/lib/notifications";
import { NextResponse } from "next/server";
import { z } from "zod";

const careNoteSchema = z.object({
  appointmentId: z.string().min(1),
  recipientId: z.string().min(1),
  summary: z.string().min(20, "Summary must be at least 20 characters"),
  observations: z.string().optional(),
  tasksCompleted: z.array(z.string()),
});

export async function POST(req: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user || user.role !== "CAREGIVER") return new NextResponse("Forbidden", { status: 403 });

    const body = await req.json();
    const result = careNoteSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Validation failed", details: result.error.format() }, { status: 400 });
    }

    const { appointmentId, recipientId, summary, observations, tasksCompleted } = result.data;

    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: { recipient: true },
    });

    if (!appointment || appointment.caregiverId !== user.id) {
      return new NextResponse("Forbidden: You do not own this appointment", { status: 403 });
    }

    const careNote = await prisma.$transaction(async (tx) => {
      const note = await tx.careNote.create({
        data: {
          appointmentId,
          recipientId,
          caregiverId: user.id,
          summary,
          observations,
          tasksCompleted,
        },
      });

      await tx.appointment.update({
        where: { id: appointmentId },
        data: {
          status: "COMPLETED",
          clockOutTime: new Date(),
        },
      });

      return note;
    });

    // Notifications for Guardian
    await sendNotification({
      userId: appointment.recipient.guardianId,
      title: "Care Note Submitted",
      body: `${user.name} has completed the session for ${appointment.recipient.name} and submitted the care note.`,
      link: "/care-notes",
    });

    return NextResponse.json(careNote, { status: 201 });
  } catch (error) {
    console.error("[CARE_NOTES_POST]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const { searchParams } = new URL(req.url);
    const recipientId = searchParams.get("recipientId");
    const appointmentId = searchParams.get("appointmentId");

    let where: any = {};
    if (recipientId) where.recipientId = recipientId;
    if (appointmentId) where.appointmentId = appointmentId;

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user) return new NextResponse("User not found", { status: 404 });

    if (user.role === "GUARDIAN") {
      where.recipient = { guardianId: user.id };
    } else if (user.role === "CAREGIVER") {
      where.caregiverId = user.id;
    } else if (user.role === "RECIPIENT") {
      where.recipient = { email: user.email };
    }

    const careNotes = await prisma.careNote.findMany({
      where,
      include: {
        caregiver: { select: { name: true, image: true } },
        recipient: { select: { name: true } },
        appointment: { select: { scheduledAt: true, durationMins: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(careNotes);
  } catch (error) {
    console.error("[CARE_NOTES_GET]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}
