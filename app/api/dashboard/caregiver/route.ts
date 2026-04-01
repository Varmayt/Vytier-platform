import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { startOfDay, endOfDay, addDays, startOfMonth, endOfMonth, differenceInMinutes } from "date-fns";

export async function GET() {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user || user.role !== "CAREGIVER") return new NextResponse("Unauthorized", { status: 403 });

    const [todayCount, weeklyCount, pendingInvites, monthlyAppointments] = await Promise.all([
      // 1. Today's sessions
      prisma.appointment.count({
        where: {
          caregiverId: user.id,
          scheduledAt: { gte: startOfDay(new Date()), lte: endOfDay(new Date()) },
          status: { in: ["PENDING", "CONFIRMED"] }
        }
      }),
      // 2. Weekly sessions
      prisma.appointment.count({
        where: {
          caregiverId: user.id,
          scheduledAt: { gte: startOfDay(new Date()), lte: endOfDay(addDays(new Date(), 7)) },
          status: { in: ["PENDING", "CONFIRMED"] }
        }
      }),
      // 3. Pending invitations
      prisma.invitation.count({
        where: { recipientEmail: user.email!, status: "PENDING" }
      }),
      // 4. Monthly completed sessions for hour calculation
      prisma.appointment.findMany({
        where: {
          caregiverId: user.id,
          status: "COMPLETED",
          clockInTime: { gte: startOfMonth(new Date()) },
          clockOutTime: { lte: endOfMonth(new Date()) }
        },
        select: { clockInTime: true, clockOutTime: true, durationMins: true }
      })
    ]);

    const monthlyMinutes = monthlyAppointments.reduce((acc: number, apt: any) => {
      if (apt.clockInTime && apt.clockOutTime) {
        return acc + differenceInMinutes(new Date(apt.clockOutTime), new Date(apt.clockInTime));
      }
      return acc + (apt.durationMins || 0);
    }, 0);

    return NextResponse.json({
      todayCount,
      weeklyCount,
      pendingInvites,
      monthlyHours: (monthlyMinutes / 60).toFixed(1)
    });

  } catch (error) {
    console.error("[CAREGIVER_DASHBOARD_GET]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}
