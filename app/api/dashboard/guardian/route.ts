import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { startOfWeek, endOfWeek, addDays, startOfDay, endOfDay } from "date-fns";

export async function GET() {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user || user.role !== "GUARDIAN") return new NextResponse("Unauthorized", { status: 403 });

    const [activeRecipients, weeklyAppointments, pendingInvites, activeCaregivers] = await Promise.all([
      // 1. Total Recipients
      prisma.recipient.count({ where: { guardianId: user.id } }),
      // 2. Next 7 days appointments
      prisma.appointment.count({
        where: {
          recipient: { guardianId: user.id },
          scheduledAt: {
            gte: startOfDay(new Date()),
            lte: endOfDay(addDays(new Date(), 7))
          },
          status: { in: ["PENDING", "CONFIRMED"] }
        }
      }),
      // 3. Pending invitations
      prisma.invitation.count({ 
        where: { 
          senderId: user.id, 
          status: "PENDING"
        } 
      }),
      // 4. Unique caregivers across recipient teams
      prisma.careTeam.groupBy({
        by: ["caregiverId"],
        where: {
          recipient: { guardianId: user.id }
        }
      }).then((res: any) => res.length)
    ]);

    return NextResponse.json({
      activeRecipients,
      weeklyAppointments,
      pendingInvites,
      activeCaregivers
    });

  } catch (error) {
    console.error("[GUARDIAN_DASHBOARD_GET]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}
