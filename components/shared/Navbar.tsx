"use client";
import { usePathname } from "next/navigation";
import { useUser, UserButton } from "@clerk/nextjs";
import NotificationBell from "./NotificationBell";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { UserRole } from "@/types";
import { Menu, Activity } from "lucide-react";
import { 
  Sheet, 
  SheetContent, 
  SheetTrigger,
  SheetHeader,
  SheetTitle
} from "@/components/ui/sheet";
import Sidebar from "./Sidebar";
import { Button } from "@/components/ui/button";

interface NavbarProps {
  user: any; // Database user
}

const ROLE_CONFIG = {
  GUARDIAN: { label: "Guardian", color: "bg-blue-100 text-blue-600 border-blue-200 ring-blue-50" },
  CAREGIVER: { label: "Caregiver", color: "bg-emerald-100 text-emerald-600 border-emerald-200 ring-emerald-50" },
  RECIPIENT: { label: "Recipient", color: "bg-amber-100 text-amber-600 border-amber-200 ring-amber-50" },
};

export default function Navbar({ user }: NavbarProps) {
  const pathname = usePathname();
  const { isLoaded } = useUser();

  // Extract page title from pathname
  const segments = pathname.split("/").filter(Boolean);
  let title = "Dashboard";
  
  if (segments.length > 1) {
    const rawTitle = segments[1].replace(/-/g, " ");
    title = rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1);
  }

  const config = ROLE_CONFIG[user.role as keyof typeof ROLE_CONFIG];

  return (
    <header className="h-20 flex items-center justify-between px-8 bg-white/80 backdrop-blur-xl border-b border-slate-100 sticky top-0 z-40 shadow-sm shadow-slate-200/20">
      <div className="flex items-center gap-6">
        {/* Mobile Hamburger Drawer */}
        <div className="lg:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl bg-slate-50 text-slate-500 hover:text-blue-600 transition-all border border-slate-100/50 shadow-sm">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-80 border-none bg-slate-900 shadow-3xl">
               <div className="h-full relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-transparent to-transparent pointer-events-none" />
                  <div className="p-8 border-b border-white/5 relative z-10 flex items-center gap-4">
                     <div className="w-12 h-12 bg-blue-600 rounded-[1.25rem] grid place-items-center shadow-xl shadow-blue-500/20">
                        <Activity className="w-7 h-7 text-white" />
                     </div>
                     <div>
                        <h3 className="text-2xl font-black text-white tracking-tighter leading-none uppercase">Vytier</h3>
                        <p className="text-[9px] font-black text-blue-400/60 uppercase tracking-widest mt-1">Coordination Mobile</p>
                     </div>
                  </div>
                  <Sidebar isMobile />
               </div>
            </SheetContent>
          </Sheet>
        </div>
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight leading-none mb-1">{title}</h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest hidden sm:block">Regional Coordination Hub</p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <NotificationBell />
        <div className="h-10 w-[1px] bg-slate-100 hidden sm:block" />
        <div className="flex items-center gap-4">
          <Badge variant="outline" className={cn("hidden lg:flex rounded-xl text-[10px] px-3 font-black uppercase tracking-widest py-1 border-none shadow-inner", config.color)}>
            {config.label}
          </Badge>
          <div className="flex items-center gap-3 border border-slate-100 p-1.5 pr-4 rounded-2xl bg-slate-50 hover:bg-white hover:border-slate-200 transition-all cursor-pointer group shadow-sm active:scale-95 duration-200 ring-1 ring-transparent hover:ring-slate-100">
            <UserButton
              afterSignOutUrl="/"
              appearance={{
                elements: {
                  userButtonTrigger: "focus:shadow-none focus:ring-0",
                  avatarBox: "w-9 h-9 rounded-xl ring-2 ring-white border border-slate-200 shadow-sm"
                }
              }}
            />
            <div className="hidden md:flex flex-col items-start leading-none group/text">
               <span className="text-[11px] font-black text-slate-900 transition-colors uppercase truncate max-w-[120px]">
                 {user.name}
               </span>
               <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter group-hover/text:text-blue-500 transition-colors">View Account</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
