import { pusherServer } from "./pusher";
import { prisma } from "./prisma";

interface SendNotificationParams {
  userId: string;        // DB user ID (not clerk ID)
  title: string;
  body: string;
  link?: string;
}

/**
 * Persists a notification in the database and broadcasts it in real-time via Pusher.
 * Uses the private-user-{userId} channel pattern for secure delivery.
 */
export async function sendNotification({ userId, title, body, link }: SendNotificationParams) {
  try {
    const notification = await prisma.notification.create({
      data: { 
        userId, 
        title, 
        body, 
        link, 
        isRead: false 
      },
    });

    // Trigger real-time event to the user's private channel
    await pusherServer.trigger(`private-user-${userId}`, "new-notification", {
      id: notification.id,
      title,
      body,
      link,
      createdAt: notification.createdAt,
      isRead: false,
    });

    return notification;
  } catch (error) {
    console.error("[SEND_NOTIFICATION_ERROR]", error);
  }
}
