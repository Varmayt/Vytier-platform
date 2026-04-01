import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user) return new NextResponse("User not found", { status: 404 });

    // Find the recipient linked to this user's account
    // Recipients in Flow 2 have linkedUserId pointing to a User
    // But recipients in Flow 1 are just an email.
    // Check both by linkedUserId or by email as fallback.
    const recipient = await prisma.recipient.findFirst({
      where: {
        OR: [
          { linkedUserId: user.id },
          { email: user.email }
        ]
      },
    });

    if (!recipient) return new NextResponse("Recipient not found for this account", { status: 404 });

    const [upcomingApts, totalVisits, careTeams, recentNotes, allAppointments] = await Promise.all([
      // 1. Next 3 upcoming
      prisma.appointment.findMany({
        where: { recipientId: recipient.id, scheduledAt: { gte: new Date() }, status: { in: ["PENDING", "CONFIRMED"] } },
        include: { caregiver: { select: { name: true, image: true } } },
        orderBy: { scheduledAt: "asc" },
        take: 3,
      }),
      // 2. Count Completed
      prisma.appointment.count({
        where: { recipientId: recipient.id, status: "COMPLETED" },
      }),
      // 3. Count Caregivers in Team
      prisma.careTeam.count({
        where: { recipientId: recipient.id },
      }),
      // 4. Last 2 care notes
      prisma.careNote.findMany({
        where: { recipientId: recipient.id },
        include: { caregiver: { select: { name: true, image: true } } },
        orderBy: { createdAt: "desc" },
        take: 2,
      }),
      // 5. All for history
      prisma.appointment.findMany({
        where: { recipientId: recipient.id },
        include: { 
          caregiver: { select: { name: true, image: true } },
          careNote: true 
        },
        orderBy: { scheduledAt: "desc" },
      })
    ]);

    return NextResponse.json({
      recipient,
      upcomingApts,
      totalVisits,
      activeCaregivers: careTeams,
      recentNotes,
      allAppointments
    });

  } catch (error) {
    console.error("[RECIPIENT_ME_GET]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}
