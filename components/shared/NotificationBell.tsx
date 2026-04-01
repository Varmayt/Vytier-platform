"use client";
import { useEffect, useState } from "react";
import { Bell, CheckSquare, Clock, ArrowRight, Activity, CalendarPlus, ClipboardList } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAppStore } from "@/store/useAppStore";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { getPusherClient } from "@/lib/pusher";
import Link from "next/link";

export default function NotificationBell() {
  const { notifications, unreadCount, setNotifications, addNotification, markNotificationRead, currentUser, setCurrentUser } = useAppStore();
  const [loading, setLoading] = useState(false);

  // 1. Initial Sync
  useEffect(() => {
    const syncData = async () => {
      setLoading(true);
      try {
        const [notifRes, userRes] = await Promise.all([
          fetch("/api/notifications"),
          fetch("/api/me") // Assuming this endpoint returns DB UserProfile
        ]);
        
        if (notifRes.ok) setNotifications(await notifRes.json());
        if (userRes.ok) setCurrentUser(await userRes.json());
      } catch (error) {
        console.error("Failed to sync coordination signals", error);
      } finally {
        setLoading(false);
      }
    };
    syncData();
  }, [setNotifications, setCurrentUser]);

  // 2. Real-Time Subscription
  useEffect(() => {
    if (!currentUser?.id) return;

    const pusher = getPusherClient();
    const channelName = `private-user-${currentUser.id}`;
    const channel = pusher.subscribe(channelName);

    channel.bind("new-notification", (data: any) => {
      // Add to store in real-time
      addNotification(data);
      // Optional: Play subtle notification sound
      if (typeof window !== "undefined") {
        const audio = new Audio("/sounds/ping.mp3");
        audio.play().catch(() => {});
      }
    });

    return () => {
      pusher.unsubscribe(channelName);
      channel.unbind_all();
    };
  }, [currentUser?.id, addNotification]);

  const handleMarkAllRead = async () => {
    try {
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
      await fetch("/api/notifications", {
        method: "PATCH",
        body: JSON.stringify({ ids: "all" })
      });
    } catch (e) {}
  };

  const handleReadSingle = async (id: string) => {
    markNotificationRead(id);
    await fetch("/api/notifications", {
      method: "PATCH",
      body: JSON.stringify({ ids: [id] })
    });
  };

  const getIcon = (title: string) => {
    if (title.includes("Booking") || title.includes("Session")) return <CalendarPlus className="w-3.5 h-3.5 text-blue-500" />;
    if (title.includes("Care Note")) return <ClipboardList className="w-3.5 h-3.5 text-emerald-500" />;
    return <Activity className="w-3.5 h-3.5 text-slate-400" />;
  };

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant="ghost" size="icon" className="relative hover:bg-slate-50 border-slate-100 h-11 w-11 rounded-2xl group transition-all">
            <Bell className="w-5 h-5 text-slate-500 group-hover:text-blue-600 transition-colors" />
            {unreadCount > 0 && (
              <Badge
                variant="destructive"
                className="absolute top-1.5 right-1.5 w-5 h-5 flex items-center justify-center p-0 rounded-full border-2 border-white text-[10px] font-black bg-rose-500 shadow-lg shadow-rose-200"
              >
                {unreadCount}
              </Badge>
            )}
          </Button>
        }
      />
      <PopoverContent className="w-96 p-0 shadow-2xl border-slate-100 rounded-[2rem] overflow-hidden animate-in zoom-in-95 duration-200" align="end" sideOffset={12}>
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-50 bg-slate-50/30">
          <div>
             <h3 className="font-black text-slate-900 text-sm tracking-tight leading-none mb-1">Coordination Signals</h3>
             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{unreadCount} New Alerts</p>
          </div>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleMarkAllRead}
              className="text-[10px] text-blue-600 hover:text-white hover:bg-blue-600 h-8 px-4 rounded-xl font-bold transition-all gap-2"
            >
              <CheckSquare className="w-3 h-3" /> Mark All
            </Button>
          )}
        </div>
        <ScrollArea className="h-[420px]">
          {notifications.length > 0 ? (
            <div className="divide-y divide-slate-50">
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={cn(
                    "px-6 py-5 transition-all duration-200 cursor-pointer group relative bg-white hover:bg-slate-50/50",
                    !notif.isRead && "bg-blue-50/20"
                  )}
                  onClick={() => handleReadSingle(notif.id)}
                >
                  {!notif.isRead && <div className="absolute left-0 top-0 w-1 h-full bg-blue-500" />}
                  <div className="flex items-start gap-4">
                     <div className={cn("mt-1 p-2 rounded-xl border transition-colors", !notif.isRead ? "bg-white border-blue-100 shadow-sm" : "bg-slate-50 border-slate-100 opacity-60")}>
                        {getIcon(notif.title)}
                     </div>
                     <div className="flex-1">
                        <div className="flex justify-between items-start mb-1">
                           <p className={cn("text-xs font-black leading-tight", notif.isRead ? "text-slate-700" : "text-slate-900")}>
                             {notif.title}
                           </p>
                           <span className="text-[9px] text-slate-300 font-bold tabular-nums">
                             {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: false })}
                           </span>
                        </div>
                        <p className={cn("text-[11px] leading-relaxed line-clamp-2", notif.isRead ? "text-slate-400 font-medium" : "text-slate-500 font-bold")}>
                          {notif.body}
                        </p>
                        {notif.link && (
                           <Link href={notif.link} className="inline-flex items-center gap-1.5 text-[10px] font-black text-blue-500 mt-2.5 hover:underline group-hover:translate-x-1 transition-transform">
                              Action Required <ArrowRight className="w-3 h-3" />
                           </Link>
                        )}
                     </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full py-24 px-8 text-center opacity-40">
              <div className="p-6 bg-slate-50 rounded-[2rem] mb-4 border border-slate-100">
                <Bell className="w-10 h-10 text-slate-300" />
              </div>
              <p className="text-sm font-black text-slate-900 tracking-tight">Signal Silence</p>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2 leading-relaxed">No new coordination events<br/>logged right now</p>
            </div>
          )}
        </ScrollArea>
        <div className="p-4 bg-slate-50/50 border-t border-slate-100">
           <Link href="/history" className="contents">
              <Button variant="ghost" className="w-full h-10 text-[10px] font-black text-slate-400 hover:text-blue-600 hover:bg-white rounded-xl gap-2 transition-all uppercase tracking-widest">
                View Full Registry History <ArrowRight className="w-4 h-4" />
              </Button>
           </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}
