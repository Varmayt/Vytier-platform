import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

const taskSchema = z.object({
  description: z.string().min(3, "Task description must be at least 3 characters"),
  frequency: z.enum(["Daily", "Weekly", "Monthly", "As Needed"]),
});

const carePlanSchema = z.object({
  recipientId: z.string().min(1, "Recipient ID is required"),
  goal: z.string().min(5, "Plan goal must be at least 5 characters"),
  tasks: z.array(taskSchema).min(1, "At least one task is required"),
});

export async function POST(req: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user || user.role !== "GUARDIAN") return new NextResponse("Forbidden", { status: 403 });

    const body = await req.json();
    const result = carePlanSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Validation failed", details: result.error.format() }, { status: 400 });
    }

    const { recipientId, goal, tasks } = result.data;

    // Access Check: recipient must belong to current guardian
    const recipient = await prisma.recipient.findUnique({
      where: { id: recipientId },
    });

    if (!recipient || recipient.guardianId !== user.id) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    // Atomic transaction: Create CarePlan + Tasks
    const carePlan = await prisma.$transaction(async (tx) => {
      const plan = await tx.carePlan.create({
        data: {
          recipientId,
          goal,
        },
      });

      const planTasks = await Promise.all(
        tasks.map((task) =>
          tx.task.create({
            data: {
              carePlanId: plan.id,
              description: task.description,
              frequency: task.frequency,
            },
          })
        )
      );

      return { ...plan, tasks: planTasks };
    });

    return NextResponse.json(carePlan, { status: 201 });
  } catch (error) {
    console.error("[CARE_PLANS_POST]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user) return new NextResponse("User not found", { status: 404 });

    const { searchParams } = new URL(req.url);
    const recipientId = searchParams.get("recipientId");

    if (!recipientId) return NextResponse.json({ error: "recipientId required" }, { status: 400 });

    const recipient = await prisma.recipient.findUnique({
      where: { id: recipientId },
    });

    if (!recipient || recipient.guardianId !== user.id) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const carePlans = await prisma.carePlan.findMany({
      where: { recipientId },
      include: { tasks: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(carePlans);
  } catch (error) {
    return new NextResponse("Internal error", { status: 500 });
  }
}
