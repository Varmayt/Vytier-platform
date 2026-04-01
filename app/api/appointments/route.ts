import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher";
import { sendNotification } from "@/lib/notifications";
import { NextResponse } from "next/server";
import { z } from "zod";
import { addMinutes, format, isWithinInterval, parseISO, startOfDay } from "date-fns";

const appointmentSchema = z.object({
  caregiverId: z.string().min(1),
  recipientId: z.string().min(1),
  carePlanId: z.string().optional(),
  scheduledAt: z.string().datetime(),
  durationMins: z.number().min(30).max(480),
  notes: z.string().optional(),
});

export async function GET(req: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user) return new NextResponse("User not found", { status: 404 });

    const { searchParams } = new URL(req.url);
    const recipientId = searchParams.get("recipientId");
    const caregiverId = searchParams.get("caregiverId");
    const status = searchParams.get("status") as any;
    const from = searchParams.get("from");
    const to = searchParams.get("to");

    let where: any = {};

    if (user.role === "GUARDIAN") {
      where.recipient = { guardianId: user.id };
    } else if (user.role === "CAREGIVER") {
      where.caregiverId = user.id;
    } else if (user.role === "RECIPIENT") {
      const recipient = await prisma.recipient.findFirst({ where: { email: user.email } });
      if (recipient) where.recipientId = recipient.id;
    }

    if (recipientId) where.recipientId = recipientId;
    if (caregiverId) where.caregiverId = caregiverId;
    if (status) where.status = status;
    if (from || to) {
      where.scheduledAt = {
        gte: from ? new Date(from) : undefined,
        lte: to ? new Date(to) : undefined,
      };
    }

    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        caregiver: { select: { id: true, name: true, image: true } },
        recipient: { select: { id: true, name: true } },
        carePlan: { select: { id: true, goal: true } },
      },
      orderBy: { scheduledAt: "asc" },
    });

    return NextResponse.json(appointments);
  } catch (error) {
    return new NextResponse("Internal error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user || user.role !== "GUARDIAN") return new NextResponse("Forbidden", { status: 403 });

    const body = await req.json();
    const result = appointmentSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Validation failed", details: result.error.format() }, { status: 400 });
    }

    const { caregiverId, recipientId, carePlanId, scheduledAt, durationMins, notes } = result.data;
    const startTime = parseISO(scheduledAt);
    const endTime = addMinutes(startTime, durationMins);
    const dayOfWeek = startTime.getDay(); // 0-6

    // 1. Conflict Check: Availability
    const availability = await prisma.availabilitySlot.findMany({
      where: { caregiverId, dayOfWeek, isBlocked: false },
    });

    const isAvailable = availability.some((slot: { startTime: string; endTime: string }) => {
      const [startH, startM] = slot.startTime.split(":").map(Number);
      const [endH, endM] = slot.endTime.split(":").map(Number);
      
      const slotStart = startOfDay(startTime);
      slotStart.setHours(startH, startM, 0, 0);
      
      const slotEnd = startOfDay(startTime);
      slotEnd.setHours(endH, endM, 0, 0);

      return startTime >= slotStart && endTime <= slotEnd;
    });

    if (!isAvailable) {
      return NextResponse.json({ error: "Caregiver not available at this time" }, { status: 400 });
    }

    // 2. Conflict Check: Existing Appointments
    const overlaps = await prisma.appointment.findFirst({
      where: {
        caregiverId,
        status: { in: ["PENDING", "CONFIRMED"] },
        OR: [
          {
            scheduledAt: { gte: startTime, lt: endTime },
          },
          {
            scheduledAt: { lte: startTime },
            // End time check manually with duration logic is tricky in query
            // but prisma can do: scheduledAt + durationMins > startTime
          },
        ],
      },
    });

    // Actually a better overlap check:
    const allCgAppointments = await prisma.appointment.findMany({
      where: { caregiverId, status: { in: ["PENDING", "CONFIRMED"] }, scheduledAt: { gte: startOfDay(startTime), lte: addMinutes(startOfDay(startTime), 1440) } },
    });

    const hasOverlap = allCgAppointments.some((apt: { scheduledAt: Date; durationMins: number }) => {
      const aptStart = new Date(apt.scheduledAt);
      const aptEnd = addMinutes(aptStart, apt.durationMins);
      return (startTime < aptEnd && endTime > aptStart);
    });

    if (hasOverlap) {
      return NextResponse.json({ error: "Caregiver already has appointment at this time" }, { status: 400 });
    }

    // 3. Ownership Check
    const recipient = await prisma.recipient.findUnique({ where: { id: recipientId } });
    if (!recipient || recipient.guardianId !== user.id) return new NextResponse("Forbidden", { status: 403 });

    // 4. Create Appointment
    const appointment = await prisma.appointment.create({
      data: {
        caregiverId,
        recipientId,
        carePlanId,
        scheduledAt: startTime,
        durationMins,
        notes,
        status: "PENDING",
      },
      include: {
        caregiver: { select: { name: true } },
        recipient: { select: { name: true } },
      }
    });

    // 5. Notifications
    await sendNotification({
      userId: caregiverId,
      title: "New Booking Request",
      body: `You have a new care session request for ${appointment.recipient.name} on ${format(startTime, "MMM d, h:mm a")}`,
      link: "/appointments",
    });

    return NextResponse.json(appointment, { status: 201 });
  } catch (error) {
    console.error("[APPOINTMENTS_POST]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}
