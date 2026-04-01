import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

const slotSchema = z.object({
  dayOfWeek: z.number().min(0).max(6),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format (HH:MM)"),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format (HH:MM)"),
  isBlocked: z.boolean().default(false),
  blockReason: z.string().optional(),
});

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    let caregiverId = searchParams.get("caregiverId");

    if (!caregiverId) {
      const { userId: clerkId } = await auth();
      if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });
      const user = await prisma.user.findUnique({ where: { clerkId } });
      if (!user) return new NextResponse("User not found", { status: 404 });
      caregiverId = user.id;
    }

    const slots = await prisma.availabilitySlot.findMany({
      where: { caregiverId },
      orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
    });

    return NextResponse.json(slots);
  } catch (error) {
    return new NextResponse("Internal error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user || user.role !== "CAREGIVER") return new NextResponse("Forbidden", { status: 403 });

    const body = await req.json();
    const { slots } = body;

    const result = z.array(slotSchema).safeParse(slots);
    if (!result.success) {
      return NextResponse.json({ error: "Validation failed", details: result.error.format() }, { status: 400 });
    }

    const validatedSlots = result.data;

    // Time validation: Start must be before End
    for (const slot of validatedSlots) {
      const [startH, startM] = slot.startTime.split(":").map(Number);
      const [endH, endM] = slot.endTime.split(":").map(Number);
      const startTotal = startH * 60 + startM;
      const endTotal = endH * 60 + endM;

      if (startTotal >= endTotal) {
        return NextResponse.json({ error: `Start time (${slot.startTime}) must be before end time (${slot.endTime})` }, { status: 400 });
      }
    }

    // Atomic Update: Delete existing and create new
    await prisma.$transaction([
      prisma.availabilitySlot.deleteMany({
        where: { caregiverId: user.id },
      }),
      prisma.availabilitySlot.createMany({
        data: validatedSlots.map((slot) => ({
          ...slot,
          caregiverId: user.id,
        })),
      }),
    ]);

    return NextResponse.json({ message: "Availability saved" });
  } catch (error) {
    console.error("[AVAILABILITY_POST]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user) return new NextResponse("User not found", { status: 404 });

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) return new NextResponse("ID required", { status: 400 });

    const slot = await prisma.availabilitySlot.findUnique({ where: { id } });
    if (!slot) return new NextResponse("Not found", { status: 404 });
    if (slot.caregiverId !== user.id) return new NextResponse("Forbidden", { status: 403 });

    await prisma.availabilitySlot.delete({ where: { id } });

    return NextResponse.json({ message: "Slot removed" });
  } catch (error) {
    return new NextResponse("Internal error", { status: 500 });
  }
}
