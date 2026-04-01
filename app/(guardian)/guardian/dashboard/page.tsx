"use client";
import { useEffect, useState } from "react";
import { 
  Users, 
  CalendarDays, 
  Mail, 
  ShieldCheck, 
  Activity, 
  Clock, 
  MapPin, 
  ChevronRight, 
  Plus, 
  CalendarPlus, 
  UserPlus, 
  Heart, 
  ClipboardList, 
  AlertCircle,
  TrendingUp,
  MessageSquare
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useUser } from "@clerk/nextjs";
import { format, startOfWeek, endOfWeek, isWithinInterval, addDays, getHours } from "date-fns";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useAppointments } from "@/hooks/useAppointments";
import { useRecipients } from "@/hooks/useRecipients";
import { useAppStore } from "@/store/useAppStore";

export default function GuardianDashboard() {
  const { user } = useUser();
  const { appointments, fetchAppointments, loading: aptLoading } = useAppointments();
  const { recipients, refresh: refreshRecs, loading: recLoading } = useRecipients();
  const { notifications, setNotifications } = useAppStore();
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    fetchAppointments();
    refreshRecs();
    const fetchNotifications = async () => {
      try {
        const res = await fetch("/api/notifications");
        if (res.ok) setNotifications(await res.json());
      } catch (e) {}
    };
    fetchNotifications();
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const res = await fetch("/api/dashboard/guardian");
      if (res.ok) setStats(await res.json());
    } catch (e) {}
  };

  const getGreeting = () => {
    const hour = getHours(new Date());
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  if (aptLoading || recLoading || !stats) {
    return (
      <div className="max-w-7xl mx-auto space-y-12 p-4">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 rounded-3xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           <Skeleton className="lg:col-span-2 h-[500px] rounded-[3rem]" />
           <Skeleton className="h-[500px] rounded-[3rem]" />
        </div>
      </div>
    );
  }

  const upcomingSessions = appointments.filter(a => a.status !== "COMPLETED" && a.status !== "CANCELLED").slice(0, 5);

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in duration-1000 p-4 pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-none mb-2">
            {getGreeting()}, {user?.firstName}
          </h1>
          <p className="text-slate-500 font-medium flex items-center gap-2">
            <Badge variant="outline" className="text-[10px] font-bold border-blue-100 text-[#1B4FD8] uppercase px-3 py-0 h-5">GUARDIAN PORTAL</Badge>
            • Your coordination summary for today
          </p>
        </div>
        <div className="flex bg-slate-100 p-1.5 rounded-2xl gap-2 shadow-sm">
           <Link href="/recipients/add" className="contents">
              <Button size="sm" className="bg-white hover:bg-slate-50 text-slate-900 font-bold rounded-xl shadow-sm border-none gap-2 px-4 h-10">
                <Plus className="w-4 h-4" /> Add Recipient
              </Button>
           </Link>
           <Link href="/scheduling/book" className="contents">
              <Button size="sm" className="bg-[#1B4FD8] hover:bg-[#1B4FD8]/90 text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 gap-2 px-4 h-10">
                <CalendarPlus className="w-4 h-4" /> Book Session
              </Button>
           </Link>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-8 rounded-[2.5rem] border-slate-100 bg-white shadow-xl shadow-slate-200/20 flex flex-col justify-between group hover:shadow-2xl transition-all duration-300">
           <div className="flex justify-between items-start mb-4">
              <div className="bg-blue-50 p-3 rounded-2xl"><Users className="w-6 h-6 text-[#1B4FD8]" /></div>
              <TrendingUp className="w-4 h-4 text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
           </div>
           <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 mb-1">Active Recipients</p>
              <h3 className="text-3xl font-black text-slate-900">{stats.activeRecipients}</h3>
           </div>
        </Card>
        <Card className="p-8 rounded-[2.5rem] border-slate-100 bg-white shadow-xl shadow-slate-200/20 flex flex-col justify-between group hover:shadow-2xl transition-all duration-300">
           <div className="flex justify-between items-start mb-4">
              <div className="bg-emerald-50 p-3 rounded-2xl"><CalendarDays className="w-6 h-6 text-emerald-500" /></div>
              <div className="text-[8px] font-black text-emerald-500 uppercase tracking-tighter self-center">NEXT 7 DAYS</div>
           </div>
           <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 mb-1">Weekly Sessions</p>
              <h3 className="text-3xl font-black text-slate-900">{stats.weeklyAppointments}</h3>
           </div>
        </Card>
        <Card className="p-8 rounded-[2.5rem] border-slate-100 bg-white shadow-xl shadow-slate-200/20 flex flex-col justify-between group hover:shadow-2xl transition-all duration-300">
           <div className="flex justify-between items-start mb-4">
              <div className="bg-amber-50 p-3 rounded-2xl"><Mail className="w-6 h-6 text-amber-500" /></div>
              <Badge className="bg-amber-100/50 text-amber-600 border-none font-bold text-[8px] px-2 h-4">OUTGOING</Badge>
           </div>
           <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 mb-1">Pending Invites</p>
              <h3 className="text-3xl font-black text-slate-900">{stats.pendingInvites}</h3>
           </div>
        </Card>
        <Card className="p-8 rounded-[2.5rem] border-slate-100 bg-white shadow-xl shadow-slate-200/20 flex flex-col justify-between group hover:shadow-2xl transition-all duration-300">
           <div className="flex justify-between items-start mb-4">
              <div className="bg-slate-900 p-3 rounded-2xl"><ShieldCheck className="w-6 h-6 text-white" /></div>
              <div className="bg-slate-100 p-1 rounded-full"><Plus className="w-3 h-3 text-slate-400" /></div>
           </div>
           <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 mb-1">Active Care Team</p>
              <h3 className="text-3xl font-black text-slate-900">{stats.activeCaregivers}</h3>
           </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
        {/* Upcoming Sessions Section */}
        <div className="lg:col-span-3 space-y-8">
           <div className="flex items-center justify-between px-2">
              <h2 className="text-xl font-black text-slate-900 flex items-center gap-3">
                 <Activity className="w-6 h-6 text-[#1B4FD8]" />
                 Upcoming Coordination
              </h2>
              <Link href="/scheduling" className="text-xs font-black text-[#1B4FD8] hover:underline flex items-center gap-1 uppercase tracking-widest">
                 View Schedule <ChevronRight className="w-3 h-3" />
              </Link>
           </div>
           <div className="space-y-4">
             {upcomingSessions.length === 0 ? (
                <div className="py-24 text-center bg-white rounded-[3rem] border border-dashed border-slate-100 flex flex-col items-center justify-center gap-4">
                   <div className="bg-slate-50 p-6 rounded-full"><CalendarDays className="w-10 h-10 text-slate-300" /></div>
                   <p className="text-sm font-bold text-slate-400 italic">No upcoming care sessions scheduled.</p>
                </div>
             ) : (
                upcomingSessions.map((apt: any) => (
                  <Card key={apt.id} className="p-6 rounded-[2.5rem] border-slate-100 bg-white hover:border-blue-100 hover:shadow-2xl transition-all group overflow-hidden relative">
                    <div className="flex items-center gap-6 relative z-10">
                       <div className="flex -space-x-4">
                          <Avatar className="w-12 h-12 border-4 border-white shadow-md ring-1 ring-emerald-50">
                             <AvatarImage src={apt.caregiver.image} />
                             <AvatarFallback className="bg-emerald-50 text-[#10B981] font-bold text-xs">{apt.caregiver.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <Avatar className="w-12 h-12 border-4 border-white shadow-md ring-1 ring-blue-50">
                             <AvatarFallback className="bg-blue-50 text-[#1B4FD8] font-bold text-xs">{apt.recipient.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                       </div>
                       <div className="flex-1">
                          <h4 className="text-base font-black text-slate-900 tracking-tight leading-none mb-1.5">{apt.recipient.name} x {apt.caregiver.name}</h4>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                             <Clock className="w-3 h-3 text-[#1B4FD8]" /> {format(new Date(apt.scheduledAt), "EEEE, MMM d @ h:mm a")}
                          </p>
                       </div>
                       <Badge className={cn("px-4 py-1.5 rounded-full font-bold uppercase tracking-widest text-[8px] border-none", 
                        apt.status === "CONFIRMED" ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600")}>
                        {apt.status}
                       </Badge>
                    </div>
                  </Card>
                ))
             )}
           </div>
        </div>

        {/* Recent Activity Section */}
        <div className="lg:col-span-2 space-y-8">
           <h2 className="text-xl font-black text-slate-900 flex items-center gap-3 px-2">
              <ClipboardList className="w-6 h-6 text-emerald-500" />
              Recent Activity
           </h2>
           <Card className="rounded-[3rem] border-slate-100 bg-white shadow-2xl shadow-slate-200/40 p-10 overflow-hidden divide-y divide-slate-50">
              {notifications.slice(0, 10).map((notif, i) => (
                <div key={notif.id} className="py-6 first:pt-0 last:pb-0 flex items-start gap-4 group">
                   <div className="bg-slate-50 p-2.5 rounded-2xl group-hover:bg-emerald-50 group-hover:text-emerald-500 transition-all text-slate-400">
                      <MessageSquare className="w-4 h-4" />
                   </div>
                   <div className="flex-1">
                      <p className="text-sm font-bold text-slate-700 leading-tight group-hover:text-slate-900 overflow-hidden text-ellipsis whitespace-nowrap max-w-[200px]" title={notif.title}>{notif.title}</p>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1.5">{format(new Date(notif.createdAt), "MMM d, h:mm a")}</p>
                   </div>
                   <ChevronRight className="w-4 h-4 text-slate-200 group-hover:text-emerald-300 transition-colors" />
                </div>
              ))}
              {notifications.length === 0 && (
                <div className="py-12 text-center opacity-30 italic font-bold text-xs text-slate-400">No recent coordination events.</div>
              )}
           </Card>
        </div>
      </div>

      {/* Quick Action Suggestion */}
      <div className="bg-slate-900 p-8 rounded-[3rem] border border-white/10 flex flex-col md:flex-row items-center gap-8 text-center md:text-left relative overflow-hidden">
         <div className="absolute top-0 left-0 w-full h-full bg-blue-500/10 pointer-events-none" />
         <div className="bg-white/10 p-5 rounded-[2rem] backdrop-blur-xl border border-white/20">
            <Heart className="w-10 h-10 text-emerald-400 animate-pulse" />
         </div>
         <div className="flex-1">
            <h3 className="text-xl font-black text-white mb-2 leading-none">Assemble Your Care Team</h3>
            <p className="text-slate-400 text-sm font-medium">Invite certified caregivers to provide professional coordination for your loved ones.</p>
         </div>
         <Link href="/recipients" className="contents">
            <Button className="rounded-2xl h-14 px-8 bg-blue-600 hover:bg-blue-700 font-black tracking-tight text-white shadow-xl shadow-blue-500/20 group">
               Invite Caregiver <UserPlus className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
         </Link>
      </div>
    </div>
  );
}
