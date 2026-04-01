import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");

  if (!token) return redirect("/dashboard");

  const invitation = await prisma.invitation.findUnique({
    where: { token }
  });

  if (!invitation || invitation.status !== "PENDING" || new Date() > invitation.expiresAt) {
    return redirect(`/invite/${token}?error=invalid_or_expired`);
  }

  await prisma.invitation.update({
    where: { id: invitation.id },
    data: { status: "REJECTED" },
  });

  return redirect(`/invite/${token}?success=declined`);
}
