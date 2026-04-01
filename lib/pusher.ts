import Pusher from "pusher";
import PusherJS from "pusher-js";

// Server-side Pusher client for triggering events
export const pusherServer = new Pusher({
  appId: process.env.PUSHER_APP_ID!,
  key: process.env.NEXT_PUBLIC_PUSHER_KEY!,
  secret: process.env.PUSHER_SECRET!,
  cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
  useTLS: true,
});

// Client-side Pusher instance (Singleton pattern to prevent connection leaks)
let pusherInstance: PusherJS | null = null;
export const getPusherClient = () => {
  if (!pusherInstance) {
    pusherInstance = new PusherJS(process.env.NEXT_PUBLIC_PUSHER_KEY!, {
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
      forceTLS: true,
    });
  }
  return pusherInstance;
};
