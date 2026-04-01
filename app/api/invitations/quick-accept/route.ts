import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");

  if (!token) return redirect("/dashboard");

  const invitation = await prisma.invitation.findUnique({ where: { token } });
  if (!invitation || invitation.status !== "PENDING" || new Date() > invitation.expiresAt) {
    return redirect(`/invite/${token}?error=invalid_or_expired`);
  }

  const metadata = invitation.metadata as any;

  if (invitation.type === "CAREGIVER_INVITE") {
    // Find caregiver by email
    const caregiver = await prisma.user.findFirst({
      where: { email: invitation.recipientEmail, role: "CAREGIVER" },
    });

    if (!caregiver) {
      return redirect(`/invite/${token}?error=caregiver_not_found`);
    }

    const recipientId = metadata.recipientId;
    if (!recipientId) return redirect(`/invite/${token}?error=invalid_metadata`);

    await prisma.$transaction([
      prisma.careTeam.create({ data: { recipientId, caregiverId: caregiver.id } }),
      prisma.invitation.update({ where: { id: invitation.id }, data: { status: "ACCEPTED" } }),
      prisma.notification.create({
        data: {
          userId: invitation.senderId,
          title: "Caregiver Accepted",
          body: `${caregiver.name} accepted your invitation`,
          type: "INVITATION_ACCEPTED",
        },
      }),
    ]);

    pusherServer.trigger(`user-${invitation.senderId}`, "new-notification", {
      title: "Caregiver Accepted",
      body: `${caregiver.name} accepted your invitation`,
    });
  } else {
    await prisma.invitation.update({ where: { id: invitation.id }, data: { status: "ACCEPTED" } });
  }

  return redirect(`/invite/${token}?success=accepted`);
}
