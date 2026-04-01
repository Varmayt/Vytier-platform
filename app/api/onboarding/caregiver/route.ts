import { auth, clerkClient } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function PATCH(req: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const body = await req.json();
    const { name, phone, location, ratePerHour, yearsExperience, occupations, skills, certificates } = body;

    const user = await prisma.user.update({
      where: { clerkId },
      data: { name, phone },
    });

    await prisma.caregiverProfile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        location,
        ratePerHour: parseFloat(ratePerHour),
        yearsExperience: parseInt(yearsExperience),
        occupations,
        skills,
        certificates,
        specializedSkills: [],
      },
      update: {
        location,
        ratePerHour: parseFloat(ratePerHour),
        yearsExperience: parseInt(yearsExperience),
        occupations,
        skills,
        certificates,
      },
    });

    // Update Clerk metadata to mark onboarding as complete
    const client = await clerkClient();
    await client.users.updateUser(clerkId, {
      publicMetadata: { onboardingComplete: true },
    });

    return NextResponse.json({ message: "Profile updated" });
  } catch (error) {
    console.error("[ONBOARDING_CAREGIVER]", error);
    return new NextResponse("Internal server error", { status: 500 });
  }
}
