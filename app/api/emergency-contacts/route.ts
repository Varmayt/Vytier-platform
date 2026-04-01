import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(10),
  relation: z.string().min(2),
});

export async function GET() {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user) return new NextResponse("User not found", { status: 404 });

    const contacts = await prisma.emergencyContact.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(contacts);
  } catch (error) {
    return new NextResponse("Internal error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user) return new NextResponse("User not found", { status: 404 });

    // Limit check
    const count = await prisma.emergencyContact.count({ where: { userId: user.id } });
    if (count >= 5) return NextResponse.json({ error: "Contact limit reached" }, { status: 400 });

    const body = await req.json();
    const result = contactSchema.safeParse(body);
    if (!result.success) return NextResponse.json(result.error.format(), { status: 400 });

    const contact = await prisma.emergencyContact.create({
      data: { ...result.data, userId: user.id },
    });

    return NextResponse.json(contact, { status: 201 });
  } catch (error) {
    return new NextResponse("Internal error", { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user) return new NextResponse("User not found", { status: 404 });

    const body = await req.json();
    const { id, ...data } = body;

    const result = contactSchema.safeParse(data);
    if (!result.success) return NextResponse.json(result.error.format(), { status: 400 });

    const contact = await prisma.emergencyContact.update({
      where: { id, userId: user.id },
      data: result.data,
    });

    return NextResponse.json(contact);
  } catch (error) {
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

    await prisma.emergencyContact.delete({
      where: { id, userId: user.id },
    });

    return NextResponse.json({ message: "Contact deleted" });
  } catch (error) {
    return new NextResponse("Internal error", { status: 500 });
  }
}
