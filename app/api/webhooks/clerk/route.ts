import { Webhook } from "svix";
import { headers } from "next/headers";
import { WebhookEvent } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { UserRole } from "@prisma/client";

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;
  if (!WEBHOOK_SECRET) {
    throw new Error("Missing CLERK_WEBHOOK_SECRET");
  }

  // Verify the webhook signature using svix
  const headerPayload = headers();
  const svix_id = headerPayload.get("svix-id");
  const svix_timestamp = headerPayload.get("svix-timestamp");
  const svix_signature = headerPayload.get("svix-signature");

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response("Missing svix headers", { status: 400 });
  }

  const payload = await req.json();
  const body = JSON.stringify(payload);

  const wh = new Webhook(WEBHOOK_SECRET);
  let evt: WebhookEvent;

  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as WebhookEvent;
  } catch {
    return new Response("Invalid webhook signature", { status: 400 });
  }

  if (evt.type === "user.created") {
    const { id, email_addresses, first_name, last_name, image_url, unsafe_metadata } =
      evt.data;

    // Role must be passed as unsafeMetadata.role during sign-up
    const role = (unsafe_metadata?.role as UserRole) || UserRole.GUARDIAN;
    const email = email_addresses[0]?.email_address;
    const name = [first_name, last_name].filter(Boolean).join(" ") || "User";

    try {
      await prisma.$transaction(async (tx: any) => {
        const user = await tx.user.create({
          data: {
            clerkId: id,
            email,
            name,
            role,
            avatarUrl: image_url || null,
          },
        });

        // Auto-create empty CaregiverProfile for caregivers
        if (role === UserRole.CAREGIVER) {
          await tx.caregiverProfile.create({
            data: {
              userId: user.id,
              occupations: [],
              skills: [],
              certificates: [],
              specializedSkills: [],
            },
          });
        }
      });
    } catch (error) {
      console.error("Error creating user in DB:", error);
      return new Response("Database error", { status: 500 });
    }
  }

  return new Response("OK", { status: 200 });
}
