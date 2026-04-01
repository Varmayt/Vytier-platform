"use client";
import { useUser, SignOutButton } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";
import { Loader2, ShieldAlert, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SyncUser({ children }: { children: React.ReactNode }) {
  const { user, isLoaded } = useUser();
  const { currentUser, setCurrentUser, fetchNotifications } = useAppStore();
  const [checking, setChecking] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const sync = async () => {
      if (!isLoaded || !user) {
        setChecking(false);
        return;
      }

      // If we already have the user in store, skip check
      if (currentUser?.clerkId === user.id) {
        setChecking(false);
        return;
      }

      try {
        const res = await fetch("/api/users/me");
        if (res.ok) {
          const dbUser = await res.json();
          setCurrentUser(dbUser);
          fetchNotifications();
          setChecking(false);
        } else if (res.status === 404) {
          // User exists in Clerk but not in DB -> Send to onboarding
          if (!pathname.startsWith("/onboarding") && pathname !== "/") {
            router.push("/onboarding");
          }
          setChecking(false);
        }
      } catch (err) {
        console.error("User sync error:", err);
        setChecking(false);
      }
    };

    sync();
  }, [user, isLoaded, pathname, currentUser]);

  if (!isLoaded || checking) {
    return (
      <div className="fixed inset-0 bg-white z-[9999] flex flex-col items-center justify-center gap-6">
        <div className="relative">
           <div className="absolute inset-0 bg-blue-400/20 blur-3xl rounded-full scale-150 animate-pulse" />
           <Loader2 className="w-12 h-12 text-[#1B4FD8] animate-spin relative z-10" />
        </div>
        <div className="space-y-1 text-center">
           <h2 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Establishing Secure Signal</h2>
           <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic">Synchronizing participant registry with regional hub</p>
        </div>
      </div>
    );
  }

  // Handle specific layout restrictions if needed
  // For example, if user is logged in but has no role, force onboarding
  if (user && !currentUser && !pathname.startsWith("/onboarding") && pathname !== "/" && !pathname.startsWith("/sign-in") && !pathname.startsWith("/sign-up") && !pathname.startsWith("/invite")) {
     router.push("/onboarding");
     return null;
  }

  return <>{children}</>;
}
