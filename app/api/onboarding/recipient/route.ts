import { auth, clerkClient } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function PATCH(req: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const body = await req.json();
    const { name, dateOfBirth, healthConditions, address } = body;

    const user = await prisma.user.update({
      where: { clerkId },
      data: { name },
    });

    // Check if recipient record already exists for this linked user
    let recipient = await prisma.recipient.findUnique({
      where: { linkedUserId: user.id },
    });

    if (!recipient) {
      // If no recipient record exists (self-onboarding), create it.
      // Note: Recipient model requires a guardianId. We'll set the user as their own guardian for independent recipients.
      recipient = await prisma.recipient.create({
        data: {
          name,
          dateOfBirth: new Date(dateOfBirth),
          healthConditions,
          address,
          linkedUserId: user.id,
          guardianId: user.id, // Self-guardian for independent onboarding
        },
      });
    } else {
      await prisma.recipient.update({
        where: { id: recipient.id },
        data: {
          name,
          dateOfBirth: new Date(dateOfBirth),
          healthConditions,
          address,
        },
      });
    }

    // Update Clerk metadata to mark onboarding as complete
    const client = await clerkClient();
    await client.users.updateUser(clerkId, {
      publicMetadata: { onboardingComplete: true },
    });

    return NextResponse.json({ message: "Profile updated" });
  } catch (error) {
    console.error("[ONBOARDING_RECIPIENT]", error);
    return new NextResponse("Internal server error", { status: 500 });
  }
}
