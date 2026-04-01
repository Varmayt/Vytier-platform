"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUser, SignOutButton } from "@clerk/nextjs";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  LayoutDashboard, 
  Users, 
  CalendarDays, 
  MessageSquare, 
  Settings, 
  Mail, 
  Clock, 
  CalendarCheck, 
  History, 
  FileText,
  LogOut,
  Shield,
  Heart,
  User as UserIcon,
  ChevronRight,
  Activity,
  UserPlus
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useAppStore } from "@/store/useAppStore";

interface SidebarProps {
  role?: "GUARDIAN" | "CAREGIVER" | "RECIPIENT";
  isMobile?: boolean;
}

const NAV_ITEMS = {
  GUARDIAN: [
    { label: "Station Dashboard", href: "/guardian/dashboard", icon: LayoutDashboard },
    { label: "Care Recipients", href: "/guardian/recipients", icon: Users },
    { label: "Coordination", href: "/guardian/scheduling", icon: CalendarDays },
    { label: "Secure Messages", href: "/guardian/messages", icon: MessageSquare },
    { label: "Registry Settings", href: "/guardian/settings", icon: Settings },
  ],
  CAREGIVER: [
    { label: "Clinical Hub", href: "/caregiver/dashboard", icon: LayoutDashboard },
    { label: "Channel Invitations", href: "/caregiver/invitations", icon: Mail },
    { label: "Availability Slots", href: "/caregiver/availability", icon: Clock },
    { label: "Assigned Sessions", href: "/caregiver/appointments", icon: CalendarCheck },
    { label: "Clinical History", href: "/caregiver/history", icon: History },
  ],
  RECIPIENT: [
    { label: "Personal Station", href: "/recipient/dashboard", icon: LayoutDashboard },
    { label: "Care Schedule", href: "/recipient/appointments", icon: CalendarDays },
    { label: "Session Records", href: "/recipient/care-notes", icon: FileText },
    { label: "Activity Logs", href: "/recipient/history", icon: History },
  ],
};

const ROLE_CONFIG = {
  GUARDIAN: { label: "Guardian Node", color: "text-blue-500", icon: Shield, bg: "bg-blue-500/10" },
  CAREGIVER: { label: "Caregiver Hub", color: "text-emerald-500", icon: Heart, bg: "bg-emerald-500/10" },
  RECIPIENT: { label: "Recipient Station", color: "text-amber-500", icon: UserIcon, bg: "bg-amber-500/10" },
};

export default function Sidebar({ role: propRole, isMobile }: SidebarProps) {
  const pathname = usePathname();
  const { currentUser } = useAppStore();
  const role = propRole || currentUser?.role as any;
  const config = role ? ROLE_CONFIG[role as keyof typeof ROLE_CONFIG] : null;
  const items = role ? NAV_ITEMS[role as keyof typeof NAV_ITEMS] : [];

  const SidebarContent = () => (
    <div className={cn(
      "flex flex-col h-full",
      isMobile ? "bg-slate-900" : "bg-slate-900 border-r border-white/5 w-80"
    )}>
      {/* Platform Branding (Desktop Only) */}
      {!isMobile && (
        <div className="p-10 border-b border-white/5 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-600 rounded-[1.25rem] grid place-items-center shadow-2xl shadow-blue-500/20">
             <Activity className="w-7 h-7 text-white" />
          </div>
          <div>
             <h3 className="text-2xl font-black text-white tracking-tighter leading-none uppercase">Vytier</h3>
             <p className="text-[9px] font-black text-blue-400/60 uppercase tracking-widest mt-1">Industrial Coord.</p>
          </div>
        </div>
      )}

      {/* Navigation Section */}
      <ScrollArea className="flex-1 px-4 py-8">
        <div className="space-y-2">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link key={item.href} href={item.href}>
                <div className={cn(
                  "flex items-center justify-between px-6 h-14 rounded-2xl transition-all duration-300 group border border-transparent select-none",
                  isActive 
                    ? "bg-white/10 text-white border-white/10 shadow-xl" 
                    : "text-slate-500 hover:text-white hover:bg-white/5"
                )}>
                  <div className="flex items-center gap-4">
                    <Icon className={cn("w-5 h-5 transition-transform duration-500", isActive ? "text-blue-500 scale-110" : "text-slate-600 group-hover:text-blue-400 group-hover:rotate-6")} />
                    <span className={cn("text-xs font-black uppercase tracking-widest", isActive ? "opacity-100" : "opacity-70 group-hover:opacity-100")}>
                      {item.label}
                    </span>
                  </div>
                  {isActive && <ChevronRight className="w-4 h-4 text-white/40" />}
                </div>
              </Link>
            );
          })}
        </div>

        {/* Action Callouts */}
        {role === "GUARDIAN" && (
           <div className="mt-12 px-2 space-y-6">
              <div className="bg-blue-600/10 rounded-[2.5rem] p-6 border border-blue-500/10 space-y-4">
                 <div className="flex items-center gap-3">
                    <UserPlus className="w-5 h-5 text-blue-500" />
                    <h4 className="text-[10px] font-black text-white uppercase tracking-widest">New Invitation</h4>
                 </div>
                 <p className="text-[11px] text-slate-400 font-medium leading-relaxed italic">Invite professional responders to your care team.</p>
                 <Link href="/guardian/recipients" className="contents">
                   <Button variant="ghost" className="w-full h-10 rounded-xl bg-blue-600 text-white font-black text-[10px] uppercase tracking-widest hover:bg-blue-500 transition-all">Launch Registry</Button>
                 </Link>
              </div>
           </div>
        )}
      </ScrollArea>

      {/* Persistence Station (Footer User Section) */}
      <div className="p-6 border-t border-white/5 bg-black/20 backdrop-blur-xl">
        <div className="flex items-center gap-4 mb-6 px-4 bg-white/5 p-4 rounded-3xl border border-white/5 shadow-inner">
          <Avatar className="w-12 h-12 ring-2 ring-blue-500/20 border-2 border-slate-900 shadow-2xl">
            <AvatarImage src={currentUser?.avatarUrl} />
            <AvatarFallback className="bg-slate-800 text-white text-xs font-black uppercase">
               {currentUser?.name?.charAt(0) || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col min-w-0">
             <span className="text-[11px] font-black text-white truncate uppercase tracking-tight">
               {currentUser?.name || "Participant Station"}
             </span>
             <Badge className={cn("w-fit text-[8px] font-black px-2 h-4 border-none mt-1 uppercase", config?.color, config?.bg)}>
               {config?.label || "VERIFIED"}
             </Badge>
          </div>
        </div>
        
        <SignOutButton>
          <Button variant="ghost" className="w-full justify-start h-14 px-6 rounded-2xl text-rose-500/60 hover:text-rose-500 hover:bg-rose-500/10 group transition-all duration-300">
             <LogOut className="w-4 h-4 mr-4 group-hover:-translate-x-1 transition-transform" />
             <span className="text-xs font-black uppercase tracking-widest">Terminate Station</span>
          </Button>
        </SignOutButton>
      </div>
    </div>
  );

  return (
    <aside className={cn(
      "h-full flex-shrink-0 relative z-50",
      isMobile ? "w-full" : "hidden lg:flex"
    )}>
      <SidebarContent />
    </aside>
  );
}
