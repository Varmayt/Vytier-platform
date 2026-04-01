import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { resend } from "@/lib/resend";
import { pusherServer } from "@/lib/pusher";
import { sendNotification } from "@/lib/notifications";
import { NextResponse } from "next/server";
import { z } from "zod";
import RecipientInviteEmail from "@/emails/RecipientInvite";
import CaregiverInviteEmail from "@/emails/CaregiverInvite";

const inviteSchema = z.object({
  recipientEmail: z.string().email(),
  type: z.enum(["CAREGIVER_INVITE", "RECIPIENT_INVITE"]),
  metadata: z.object({
    recipientId: z.string().optional(),
    recipientName: z.string().optional(),
    guardianName: z.string().optional(),
    location: z.string().optional(),
    startDate: z.string().optional(),
  }).optional(),
});

type InvitationMetadata = {
  recipientId?: string;
  recipientName?: string;
  guardianName?: string;
  location?: string;
  startDate?: string;
};

export async function POST(req: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user) return new NextResponse("User not found", { status: 404 });

    const body = await req.json();
    const result = inviteSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Validation failed", details: result.error.format() }, { status: 400 });
    }

    const { recipientEmail, type, metadata } = result.data;

    const existing = await prisma.invitation.findFirst({
      where: { recipientEmail, type, status: "PENDING" },
    });

    if (existing) {
      return NextResponse.json({ error: "Invitation already pending for this email" }, { status: 400 });
    }

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    const invitation = await prisma.invitation.create({
      data: {
        senderId: user.id,
        recipientEmail,
        type,
        expiresAt,
        metadata: metadata || {},
      },
    });

    try {
      if (type === "RECIPIENT_INVITE") {
        await resend.emails.send({
          from: "Vytier <onboarding@resend.dev>",
          to: recipientEmail,
          subject: `${user.name} has invited you to Vytier`,
          react: RecipientInviteEmail({
            token: invitation.token,
            guardianName: user.name || "A Guardian",
            recipientName: recipientEmail.split("@")[0],
          }),
        });
      } else {
        await resend.emails.send({
          from: "Vytier <invites@resend.dev>",
          to: recipientEmail,
          subject: `Care Invitation: ${metadata?.recipientName}`,
          react: CaregiverInviteEmail({
            token: invitation.token,
            guardianName: user.name || "A Guardian",
            recipientName: metadata?.recipientName || "a recipient",
            location: metadata?.location,
            startDate: metadata?.startDate,
          }),
        });
      }
    } catch (emailError) {
      console.error("[EMAIL_SEND_ERROR]", emailError);
      return NextResponse.json({ error: "Invitation record created but email failed to send" }, { status: 500 });
    }

    return NextResponse.json({ message: "Invitation sent", invitationId: invitation.id }, { status: 201 });
  } catch (error) {
    console.error("[INVITATIONS_POST]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}

export async function GET() {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user) return new NextResponse("User not found", { status: 404 });

    const invitations = await prisma.invitation.findMany({
      where: {
        OR: [
          { senderId: user.id },
          { recipientEmail: user.email },
        ],
      },
      include: {
        sender: {
          select: {
            name: true,
            image: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(invitations);
  } catch (error) {
    return new NextResponse("Internal error", { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user) return new NextResponse("User not found", { status: 404 });

    const body = await req.json();
    const { token, status } = body;

    const invitation = await prisma.invitation.findUnique({
      where: { token },
    });

    if (!invitation) return NextResponse.json({ error: "Invalid token" }, { status: 404 });
    if (invitation.status !== "PENDING") return NextResponse.json({ error: "Invitation already processed" }, { status: 400 });
    if (new Date() > invitation.expiresAt) return NextResponse.json({ error: "Invitation expired" }, { status: 410 });

    // Ensure the current user is the one invited
    if (invitation.recipientEmail !== user.email) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    if (status === "ACCEPTED") {
      const metadata = invitation.metadata as InvitationMetadata;

      if (invitation.type === "CAREGIVER_INVITE") {
        if (!user || user.role !== "CAREGIVER") {
            return NextResponse.json({ error: "Only caregivers can accept caregiver invitations" }, { status: 403 });
        }

        const recipientId = metadata.recipientId;
        if (!recipientId) return NextResponse.json({ error: "Invalid invitation metadata" }, { status: 400 });

        await prisma.$transaction([
          prisma.careTeam.create({
            data: {
              recipientId,
              caregiverId: user.id,
            },
          }),
          prisma.invitation.update({
            where: { id: invitation.id },
            data: { status: "ACCEPTED" },
          }),
        ]);

        await sendNotification({
          userId: invitation.senderId,
          title: "Invitation Accepted",
          body: `${user.name} joined ${metadata.recipientName}'s care team`,
          link: `/recipients/${recipientId}`,
        });
      } else {
        await prisma.invitation.update({
          where: { id: invitation.id },
          data: { status: "ACCEPTED" },
        });
      }
    } else {
      await prisma.invitation.update({
        where: { id: invitation.id },
        data: { status: "REJECTED" },
      });
    }

    return NextResponse.json({ message: `Invitation ${status.toLowerCase()}` });
  } catch (error) {
    console.error("[INVITATIONS_PATCH]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}
