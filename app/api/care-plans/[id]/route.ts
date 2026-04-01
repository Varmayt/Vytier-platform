import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user) return new NextResponse("User not found", { status: 404 });

    const body = await req.json();
    const { goal, tasks } = body;

    const plan = await prisma.carePlan.findUnique({
      where: { id: params.id },
      include: { recipient: true, tasks: true },
    });

    if (!plan) return new NextResponse("Not found", { status: 404 });
    if (plan.recipient.guardianId !== user.id) return new NextResponse("Forbidden", { status: 403 });

    // Transactional Update
    const updatedPlan = await prisma.$transaction(async (tx) => {
      // 1. Update the plan goal
      if (goal) {
        await tx.carePlan.update({
          where: { id: params.id },
          data: { goal },
        });
      }

      // 2. Process tasks
      if (tasks && Array.isArray(tasks)) {
        const currentTaskIds = plan.tasks.map((t) => t.id);
        const incomingTaskIds = tasks.filter((t) => t.id).map((t) => t.id);
        const tasksToDelete = currentTaskIds.filter((id) => !incomingTaskIds.includes(id));

        // Delete tasks not in the incoming request
        if (tasksToDelete.length > 0) {
          await tx.task.deleteMany({
            where: { id: { in: tasksToDelete } },
          });
        }

        // Update or Create incoming tasks
        await Promise.all(
          tasks.map((task) => {
            if (task.id) {
              return tx.task.update({
                where: { id: task.id },
                data: {
                  description: task.description,
                  frequency: task.frequency,
                  isCompleted: task.isCompleted,
                },
              });
            } else {
              return tx.task.create({
                data: {
                  carePlanId: params.id,
                  description: task.description,
                  frequency: task.frequency,
                },
              });
            }
          })
        );
      }

      return tx.carePlan.findUnique({
        where: { id: params.id },
        include: { tasks: true },
      });
    });

    return NextResponse.json(updatedPlan);
  } catch (error) {
    console.error("[CARE_PLANS_PUT]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user) return new NextResponse("User not found", { status: 404 });

    const plan = await prisma.carePlan.findUnique({
      where: { id: params.id },
      include: { recipient: true },
    });

    if (!plan) return new NextResponse("Not found", { status: 404 });
    if (plan.recipient.guardianId !== user.id) return new NextResponse("Forbidden", { status: 403 });

    await prisma.carePlan.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: "Care plan deleted" });
  } catch (error) {
    console.error("[CARE_PLANS_DELETE]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}
