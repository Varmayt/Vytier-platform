import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher";
import { sendNotification } from "@/lib/notifications";
import { format } from "date-fns";
import { NextResponse } from "next/server";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user) return new NextResponse("User not found", { status: 404 });

    const body = await req.json();
    const { status, clockInTime } = body;

    const appointment = await prisma.appointment.findUnique({
      where: { id: params.id },
      include: { recipient: true, caregiver: true },
    });

    if (!appointment) return new NextResponse("Not found", { status: 404 });
    if (appointment.status === "COMPLETED") return NextResponse.json({ error: "Cannot change status of completed appointment" }, { status: 409 });

    let allowed = false;

    // Role-based logic
    if (user.role === "CAREGIVER" && appointment.caregiverId === user.id) {
      if (status === "CONFIRMED" || status === "REJECTED" || clockInTime) {
        if (appointment.status === "PENDING" || appointment.status === "CONFIRMED") allowed = true;
      }
    } else if (user.role === "GUARDIAN" && appointment.recipient.guardianId === user.id) {
      if (status === "CANCELLED") {
        if (appointment.status === "PENDING" || appointment.status === "CONFIRMED") allowed = true;
      }
    }

    if (!allowed) return new NextResponse("Action not allowed", { status: 403 });

    const updated = await prisma.appointment.update({
      where: { id: params.id },
      data: { 
        status: status || appointment.status,
        clockInTime: clockInTime ? new Date(clockInTime) : undefined 
      },
      include: { recipient: true, caregiver: true },
    });

    // Notifications
    const targetUserId = user.role === "CAREGIVER" ? updated.recipient.guardianId : updated.caregiverId;
    const notificationTitle = `Session ${status.charAt(0) + status.slice(1).toLowerCase()}`;
    const notificationBody = `The care session for ${updated.recipient.name} on ${format(new Date(updated.scheduledAt), "MMM d")} has been ${status.toLowerCase()} by ${user.name}`;

    await sendNotification({
      userId: targetUserId,
      title: notificationTitle,
      body: notificationBody,
      link: user.role === "CAREGIVER" ? "/scheduling" : "/appointments",
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("[APPOINTMENT_PATCH]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}
