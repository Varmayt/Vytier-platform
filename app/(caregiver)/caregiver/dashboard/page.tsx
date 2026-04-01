"use client";
import { useEffect, useState } from "react";
import { 
  CalendarDays, 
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
  MessageSquare,
  Timer,
  Play,
  RotateCcw,
  History,
  Activity,
  ArrowRight,
  Stethoscope
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { format, isToday, isBefore, startOfHour, addMinutes, differenceInMinutes, startOfMonth, endOfMonth } from "date-fns";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useAppointments } from "@/hooks/useAppointments";
import { useUser } from "@clerk/nextjs";

export default function CaregiverDashboard() {
  const { user } = useUser();
  const { appointments, fetchAppointments, loading } = useAppointments();
  const [stats, setStats] = useState<any>(null);
  const [invites, setInvites] = useState<any[]>([]);

  useEffect(() => {
    fetchAppointments();
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, invitesRes] = await Promise.all([
        fetch("/api/dashboard/caregiver"),
        fetch("/api/invitations?status=PENDING")
      ]);
      if (statsRes.ok) setStats(await statsRes.json());
      if (invitesRes.ok) setInvites(await invitesRes.json());
    } catch (e) {}
  };

  if (loading || !stats) {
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

  const todaySessions = appointments.filter(a => isToday(new Date(a.scheduledAt)) && a.status !== "COMPLETED");

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in duration-1000 p-4 pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-none mb-2">
             Ready for Duty, {user?.firstName}
          </h1>
          <p className="text-slate-500 font-medium flex items-center gap-2">
            <Badge className="bg-emerald-500 text-white border-none text-[10px] uppercase px-3 py-0 h-5">PROFESSIONAL STATUS: ACTIVE</Badge>
            • Your coordination schedule for today
          </p>
        </div>
        <div className="flex gap-4">
           <Link href="/availability" className="contents">
              <Button className="bg-[#10B981] hover:bg-[#10B981]/90 text-white font-black rounded-2xl h-14 px-8 shadow-xl shadow-emerald-500/20 group">
                Update Availability <Clock className="w-5 h-5 ml-2 group-hover:rotate-12 transition-transform" />
              </Button>
           </Link>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-8 rounded-[2.5rem] border-slate-100 bg-white shadow-xl shadow-slate-200/20 flex flex-col justify-between group hover:shadow-2xl transition-all duration-300">
           <div className="flex justify-between items-start mb-4">
              <div className="bg-blue-50 p-3 rounded-2xl"><Timer className="w-6 h-6 text-[#1B4FD8]" /></div>
              <Activity className="w-4 h-4 text-emerald-500 animate-pulse" />
           </div>
           <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 mb-1">Sessions Today</p>
              <h3 className="text-3xl font-black text-slate-900">{stats.todayCount}</h3>
           </div>
        </Card>
        <Card className="p-8 rounded-[2.5rem] border-slate-100 bg-white shadow-xl shadow-slate-200/20 flex flex-col justify-between group hover:shadow-2xl transition-all duration-300">
           <div className="flex justify-between items-start mb-4">
              <div className="bg-emerald-50 p-3 rounded-2xl"><CalendarDays className="w-6 h-6 text-[#10B981]" /></div>
              <Badge variant="ghost" className="text-[8px] font-black">NEXT 7 DAYS</Badge>
           </div>
           <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 mb-1">Weekly Volume</p>
              <h3 className="text-3xl font-black text-slate-900">{stats.weeklyCount}</h3>
           </div>
        </Card>
        <Card className="p-8 rounded-[2.5rem] border-slate-100 bg-white shadow-xl shadow-slate-200/20 flex flex-col justify-between group hover:shadow-2xl transition-all duration-300">
           <div className="flex justify-between items-start mb-4">
              <div className="bg-amber-50 p-3 rounded-2xl"><MessageSquare className="w-6 h-6 text-amber-500" /></div>
              {stats.pendingInvites > 0 && <div className="w-2 h-2 bg-rose-500 rounded-full animate-ping" />}
           </div>
           <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 mb-1">Pending Invitations</p>
              <h3 className="text-3xl font-black text-slate-900">{stats.pendingInvites}</h3>
           </div>
        </Card>
        <Card className="p-8 rounded-[2.5rem] border-slate-100 bg-white shadow-xl shadow-slate-200/20 flex flex-col justify-between group hover:shadow-2xl transition-all duration-300">
           <div className="flex justify-between items-start mb-4">
              <div className="bg-indigo-50 p-3 rounded-2xl"><History className="w-6 h-6 text-indigo-500" /></div>
              <TrendingUp className="w-4 h-4 text-emerald-500" />
           </div>
           <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 mb-1">Monthly Hours</p>
              <h3 className="text-3xl font-black text-slate-900">{stats.monthlyHours} <span className="text-xs font-bold text-slate-300">HRS</span></h3>
           </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
        {/* Today's Schedule List */}
        <div className="lg:col-span-3 space-y-8">
           <div className="flex items-center justify-between px-2">
              <h2 className="text-xl font-black text-slate-900 flex items-center gap-3">
                 <Activity className="w-6 h-6 text-emerald-500" />
                 Active Duty Schedule
              </h2>
              <Link href="/appointments" className="text-[10px] font-black text-emerald-500 uppercase tracking-widest hover:underline flex items-center gap-1">
                 View Full Plan <ChevronRight className="w-3 h-3" />
              </Link>
           </div>
           <div className="space-y-4">
              {todaySessions.length === 0 ? (
                <div className="py-24 text-center bg-white rounded-[3rem] border border-dashed border-slate-100 opacity-60">
                   <div className="bg-slate-50 p-6 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
                      <CalendarDays className="w-10 h-10 text-slate-300" />
                   </div>
                   <p className="text-sm font-bold text-slate-400 italic">No coordinated sessions scheduled for today.</p>
                </div>
              ) : (
                todaySessions.sort((a,b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()).map(apt => (
                  <Card key={apt.id} className="p-8 rounded-[3rem] border-slate-100 bg-white hover:border-emerald-200 transition-all group overflow-hidden relative">
                    <div className="flex items-center gap-6 relative z-10">
                       <Avatar className="w-16 h-16 border-4 border-slate-50 shadow-md">
                          <AvatarFallback className="bg-blue-50 text-blue-600 font-bold text-xl">{apt.recipient.name.charAt(0)}</AvatarFallback>
                       </Avatar>
                       <div className="flex-1">
                          <h4 className="text-xl font-black text-slate-900 tracking-tight leading-none mb-1.5 group-hover:text-emerald-600 transition-colors">{apt.recipient.name}</h4>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                             <Clock className="w-3 h-3 text-emerald-500" /> {format(new Date(apt.scheduledAt), "h:mm a")} • {apt.durationMins} MIN SESS.
                          </p>
                       </div>
                       <Link href={`/appointments/${apt.id}`} className="contents">
                          <Button className="rounded-2xl h-12 px-6 bg-slate-900 hover:bg-slate-800 text-white font-bold gap-2 group-hover:shadow-xl group-hover:shadow-emerald-500/10 active:scale-[0.98] transition-all">
                             Start <Play className="w-4 h-4 text-emerald-400 fill-emerald-400" />
                          </Button>
                       </Link>
                    </div>
                  </Card>
                ))
              )}
           </div>
        </div>

        {/* Invitations Section */}
        <div className="lg:col-span-2 space-y-8">
           <h2 className="text-xl font-black text-slate-900 flex items-center gap-3 px-2">
              <UserPlus className="w-6 h-6 text-blue-500" />
              Direct Requests
           </h2>
           <div className="space-y-4">
              {invites.slice(0, 2).map((inv: any) => (
                <Card key={inv.id} className="p-8 rounded-[3rem] border-slate-100 bg-white shadow-xl shadow-slate-200/20 overflow-hidden relative">
                   <div className="absolute top-0 right-0 p-8 opacity-[0.03]"><Stethoscope className="w-24 h-24" /></div>
                   <div className="flex items-center gap-4 mb-6">
                      <Avatar className="w-10 h-10 border-2 border-slate-50 ring-1 ring-slate-100">
                         <AvatarFallback className="bg-amber-50 text-amber-600 font-bold">{inv.guardian.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-black text-slate-900 leading-none">{inv.guardian.name}</p>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">SENT {format(new Date(inv.createdAt), "MMM d")}</p>
                      </div>
                   </div>
                   <p className="text-xs text-slate-500 font-medium leading-relaxed italic mb-8">
                    "Invited you to handle coordination for {inv.recipientName}..."
                   </p>
                   <Link href="/invitations" className="contents">
                      <Button variant="ghost" className="w-full rounded-2xl h-12 font-bold text-blue-600 hover:bg-blue-50/50 gap-2 border border-blue-50">
                        Review Invitation <Plus className="w-4 h-4" />
                      </Button>
                   </Link>
                </Card>
              ))}
              {invites.length > 2 && (
                <Link href="/invitations" className="block text-center text-xs font-black text-blue-600 hover:underline uppercase tracking-widest">
                   + See all pending requests
                </Link>
              )}
              {invites.length === 0 && (
                <div className="py-12 text-center opacity-30 italic font-bold text-xs text-slate-400 bg-slate-50/50 rounded-[2.5rem] border border-dashed border-slate-200">No new invitation requests.</div>
              )}
           </div>
        </div>
      </div>

      <Link href="/history" className="contents">
        <div className="bg-slate-900 p-8 rounded-[3.5rem] border border-white/10 flex flex-col md:flex-row items-center gap-8 text-center md:text-left relative overflow-hidden cursor-pointer hover:bg-slate-800 transition-colors group">
           <div className="bg-white/10 p-5 rounded-[2rem] backdrop-blur-xl border border-white/20">
              <History className="w-10 h-10 text-blue-400" />
           </div>
           <div className="flex-1">
              <h3 className="text-xl font-black text-white mb-2 leading-none">Your Clinical Legacy</h3>
              <p className="text-slate-400 text-sm font-medium">Verify your professional coordination history and clinical legacies logged in our secure registry.</p>
           </div>
           <Button className="rounded-2xl h-14 px-8 bg-blue-600 hover:bg-blue-700 font-black tracking-tight text-white shadow-xl shadow-blue-500/20">
              View History Table <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
           </Button>
        </div>
      </Link>
    </div>
  );
}
