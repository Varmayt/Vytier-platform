import { currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

// This page reads the user's role from DB and redirects to the correct dashboard
export default async function DashboardRedirectPage() {
  const clerkUser = await currentUser();
  if (!clerkUser) redirect("/sign-in");

  const dbUser = await prisma.user.findUnique({
    where: { clerkId: clerkUser.id },
  });

  if (!dbUser) redirect("/onboarding");

  // Role-based redirect
  switch (dbUser.role) {
    case "GUARDIAN":
      redirect("/guardian/dashboard");
    case "CAREGIVER":
      redirect("/caregiver/dashboard");
    case "RECIPIENT":
      redirect("/recipient/dashboard");
    default:
      redirect("/onboarding");
  }
}
