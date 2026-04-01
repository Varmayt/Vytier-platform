import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function PATCH(req: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const body = await req.json();
    const { name, phone, avatarUrl } = body;

    const user = await prisma.user.update({
      where: { clerkId },
      data: {
        name: name || undefined,
        phone: phone || undefined,
        avatarUrl: avatarUrl || undefined,
      },
    });

    return NextResponse.json(user);
  } catch (error) {
    console.error("[PROFILE_PATCH]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}
