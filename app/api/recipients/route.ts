import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

const recipientSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email format").optional().or(z.literal("")),
  dateOfBirth: z.string().datetime().optional().or(z.literal("")),
  healthConditions: z.array(z.string()).min(1, "At least one health condition is required"),
  address: z.string().optional(),
});

export async function GET() {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({
      where: { clerkId },
    });

    if (!user || user.role !== "GUARDIAN") {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const recipients = await prisma.recipient.findMany({
      where: { guardianId: user.id },
      include: {
        _count: { select: { carePlans: true } },
        careTeams: { include: { caregiver: { select: { name: true } } } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(recipients);
  } catch (error) {
    console.error("[RECIPIENTS_GET]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user || user.role !== "GUARDIAN") return new NextResponse("Forbidden", { status: 403 });

    const body = await req.json();
    const result = recipientSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Validation failed", details: result.error.format() }, { status: 400 });
    }

    const { name, email, dateOfBirth, healthConditions, address } = result.data;

    // Optional email uniqueness check
    if (email) {
      const existing = await prisma.recipient.findFirst({ where: { email } });
      if (existing) {
        return NextResponse.json({ error: "Recipient with this email already exists" }, { status: 409 });
      }
    }

    const recipient = await prisma.recipient.create({
      data: {
        name,
        email: email || null,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
        healthConditions,
        address: address || null,
        guardianId: user.id,
      },
    });

    return NextResponse.json(recipient, { status: 201 });
  } catch (error) {
    console.error("[RECIPIENTS_POST]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}
