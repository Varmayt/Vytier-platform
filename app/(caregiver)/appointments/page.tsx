"use client";
import { useEffect, useState } from "react";
import { 
  Calendar, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  XCircle, 
  ChevronRight, 
  User, 
  Heart, 
  ClipboardList, 
  MoreVertical,
  Activity,
  AlertCircle,
  ShieldCheck,
  Smartphone,
  Lock,
  ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AppointmentCardSkeleton } from "@/components/shared/Skeletons";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useAppointments } from "@/hooks/useAppointments";
import type { AppointmentWithDetails } from "@/hooks/useAppointments";
import Link from "next/link";
import { format, isToday, isBefore, startOfHour, addMinutes } from "date-fns";

const STATUS_THEMES: Record<string, { bg: string; text: string; dot: string; shadow: string }> = {
  PENDING: { bg: "bg-amber-50", text: "text-amber-600", dot: "bg-amber-500", shadow: "shadow-amber-500/10" },
  CONFIRMED: { bg: "bg-emerald-50", text: "text-emerald-600", dot: "bg-emerald-500", shadow: "shadow-emerald-500/10" },
  REJECTED: { bg: "bg-rose-50", text: "text-rose-600", dot: "bg-rose-500", shadow: "shadow-rose-500/10" },
  COMPLETED: { bg: "bg-slate-50", text: "text-slate-500", dot: "bg-slate-400", shadow: "shadow-slate-500/10" },
  CANCELLED: { bg: "bg-slate-50", text: "text-slate-400", dot: "bg-slate-300", shadow: "shadow-slate-500/10" },
};

export default function caregiverAppointmentsPage() {
  const { appointments, loading, fetchAppointments, updateAppointmentStatus } = useAppointments();
  const [activeTab, setActiveTab] = useState("TODAY");

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleStatusUpdate = async (id: string, status: string) => {
    const success = await updateAppointmentStatus(id, status);
    if (success) fetchAppointments();
  };

  const filterAppointments = (type: string) => {
    const now = new Date();
    switch (type) {
      case "TODAY":
        return appointments.filter((apt: AppointmentWithDetails) => isToday(new Date(apt.scheduledAt)) && apt.status !== "COMPLETED");
      case "UPCOMING":
        return appointments.filter((apt: AppointmentWithDetails) => !isToday(new Date(apt.scheduledAt)) && isBefore(now, new Date(apt.scheduledAt)) && apt.status !== "COMPLETED");
      case "PAST":
        return appointments.filter((apt: AppointmentWithDetails) => apt.status === "COMPLETED" || isBefore(new Date(apt.scheduledAt), now));
      default:
        return appointments;
    }
  };

  const renderList = (type: string) => {
    const list = filterAppointments(type).sort((a: AppointmentWithDetails, b: AppointmentWithDetails) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());

    if (list.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-32 text-center bg-white rounded-[4rem] border border-slate-100 shadow-2xl shadow-slate-200/40 relative overflow-hidden group animate-in zoom-in-95 duration-700">
          <div className="absolute top-0 right-0 p-20 opacity-[0.02] pointer-events-none group-hover:rotate-12 transition-transform"><Calendar className="w-48 h-48" /></div>
          <div className="bg-slate-50 p-10 rounded-[3rem] mb-8 shadow-inner relative group-hover:scale-110 transition-transform">
            <Calendar className="w-12 h-12 text-slate-300" />
          </div>
          <h3 className="text-2xl font-black text-slate-900 mb-2 uppercase tracking-tighter">No Active Sessions</h3>
          <p className="text-slate-400 font-bold text-[11px] uppercase tracking-widest italic max-w-xs mx-auto leading-relaxed">Please monitor your coordination channel for new participant bookings.</p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {list.map((apt: AppointmentWithDetails) => (
          <Card key={apt.id} className="p-10 rounded-[3.5rem] border-slate-100 hover:border-emerald-200 transition-all duration-500 hover:shadow-[0_40px_100px_-20px_rgba(16,185,129,0.1)] bg-white group flex flex-col justify-between relative shadow-xl shadow-slate-200/10">
            <div className="space-y-8">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-6">
                  <Avatar className="w-20 h-20 border-8 border-white shadow-2xl shadow-slate-200 ring-2 ring-slate-100 group-hover:scale-110 transition-transform duration-700">
                    <AvatarFallback className="bg-slate-50 text-slate-400 font-black text-2xl uppercase">
                      {apt.recipient.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="space-y-2">
                    <h4 className="text-xl font-black text-slate-900 group-hover:text-emerald-600 transition-colors uppercase leading-none tracking-tight">{apt.recipient.name}</h4>
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] italic">Session Recipient</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 p-6 rounded-[2.5rem] border border-slate-100 shadow-inner space-y-6">
                 <div className="flex items-center gap-5">
                    <div className="bg-white p-3 rounded-2xl shadow-sm"><Clock className="w-5 h-5 text-emerald-500" /></div>
                    <div className="flex-1">
                       <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 italic leading-none">Shift Telemetry</p>
                       <p className="text-sm font-black text-slate-800 uppercase tabular-nums tracking-tight">
                         {format(new Date(apt.scheduledAt), "MMM d • h:mm a")}
                       </p>
                       <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-tighter italic">Duration: {apt.durationMins} MINS</p>
                    </div>
                 </div>
                 {apt.carePlan && (
                    <div className="flex items-center gap-5 pt-4 border-t border-slate-200/50">
                       <div className="bg-white p-3 rounded-2xl shadow-sm"><ClipboardList className="w-5 h-5 text-blue-500" /></div>
                       <div className="flex-1">
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 italic leading-none">Clinical Objective</p>
                          <p className="text-sm font-black text-slate-800 truncate uppercase mt-0.5 tracking-tight">{apt.carePlan.goal}</p>
                       </div>
                    </div>
                 )}
              </div>
              
              <Badge className={cn("w-full h-10 rounded-2xl font-black uppercase tracking-[0.2em] text-[9px] border-none flex items-center justify-center gap-3 shadow-lg",
                 STATUS_THEMES[apt.status].bg, STATUS_THEMES[apt.status].text, STATUS_THEMES[apt.status].shadow)}>
                 <div className={cn("w-1.5 h-1.5 rounded-full animate-pulse", STATUS_THEMES[apt.status].dot)} />
                 Status: {apt.status} Registry
              </Badge>
            </div>

            <div className="mt-12 pt-8 border-t border-slate-50 flex flex-col gap-4">
              {apt.status === "PENDING" && (
                <div className="flex gap-4">
                  <Button 
                    onClick={() => handleStatusUpdate(apt.id, "CONFIRMED")} 
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 h-14 rounded-3xl font-black text-white shadow-2xl shadow-emerald-500/20 active:scale-95 transition-all uppercase text-[10px] tracking-widest"
                  >
                    Accept Signal
                  </Button>
                  <Button 
                    variant="ghost"
                    onClick={() => handleStatusUpdate(apt.id, "REJECTED")}
                    className="flex-1 h-14 rounded-3xl font-black text-rose-500 hover:bg-rose-50 bg-slate-50 border border-slate-100 uppercase text-[10px] tracking-widest"
                  >
                    Reject Hub
                  </Button>
                </div>
              )}
              {apt.status === "CONFIRMED" && isToday(new Date(apt.scheduledAt)) && (
                <Link href={`/caregiver/appointments/${apt.id}`} className="contents">
                  <Button className="w-full bg-slate-900 hover:bg-black h-16 rounded-[2rem] font-black text-white shadow-2xl shadow-slate-900/20 gap-4 group transition-all active:scale-95 text-lg">
                    <Activity className="w-6 h-6 group-hover:scale-110 transition-transform" />
                    Start Session
                  </Button>
                </Link>
              )}
              {apt.status === "COMPLETED" && (
                <Button variant="ghost" className="w-full h-16 rounded-[2rem] bg-slate-50 text-slate-400 font-extrabold uppercase tracking-widest border border-slate-100 hover:bg-white hover:text-blue-600 hover:border-blue-100 transition-all gap-4 group">
                  Audit Summary <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              )}
              {apt.status === "CONFIRMED" && !isToday(new Date(apt.scheduledAt)) && (
                <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 flex items-center justify-center gap-4 text-slate-400">
                   <Clock className="w-5 h-5 text-amber-500" />
                   <span className="text-[10px] font-black uppercase tracking-[0.2em] italic">Session Locked • Upcoming</span>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>
    );
  };

  if (loading && appointments.length === 0) {
    return (
      <div className="max-w-7xl mx-auto space-y-12 p-8 pt-4">
        <div className="bg-white p-10 rounded-[4rem] border border-slate-100 shadow-sm flex justify-between items-center">
           <div className="space-y-3">
              <div className="h-10 w-64 bg-slate-100 rounded-2xl animate-pulse" />
              <div className="h-4 w-48 bg-slate-50 rounded-lg animate-pulse" />
           </div>
           <div className="h-14 w-80 bg-slate-100 rounded-3xl animate-pulse" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1,2,3,4,5,6].map(i => <AppointmentCardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 p-8 pt-4">
      <div className="bg-white p-10 rounded-[4rem] border border-slate-100 shadow-xl shadow-slate-200/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-10 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-12 opacity-[0.015] pointer-events-none group-hover:scale-110 transition-transform"><Activity className="w-24 h-24" /></div>
        <div className="flex items-center gap-8">
          <div className="bg-emerald-50 p-6 rounded-[2.5rem] shadow-inner ring-1 ring-emerald-100/50 group-hover:scale-110 transition-transform duration-500">
            <Calendar className="w-10 h-10 text-[#10B981]" />
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter leading-none uppercase">Clinical Sessions</h1>
            <p className="text-[12px] font-black text-slate-400 uppercase tracking-widest italic">Review and execute your scheduled care coordination station missions</p>
          </div>
        </div>

        <Tabs defaultValue="TODAY" className="w-full md:w-auto" onValueChange={setActiveTab}>
          <TabsList className="grid w-full md:w-[600px] grid-cols-3 p-2 bg-slate-50 rounded-[2.25rem] h-20 border border-slate-100 shadow-inner">
            <TabsTrigger value="TODAY" className="rounded-2xl font-black text-[11px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-emerald-600 data-[state=active]:shadow-2xl transition-all h-full scale-[0.85] data-[state=active]:scale-100">Live Today</TabsTrigger>
            <TabsTrigger value="UPCOMING" className="rounded-2xl font-black text-[11px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-emerald-600 data-[state=active]:shadow-2xl transition-all h-full scale-[0.85] data-[state=active]:scale-100">Registry Upcoming</TabsTrigger>
            <TabsTrigger value="PAST" className="rounded-2xl font-black text-[11px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-emerald-600 data-[state=active]:shadow-2xl transition-all h-full scale-[0.85] data-[state=active]:scale-100">Care History</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="relative">
        <Tabs value={activeTab} className="w-full">
          <TabsContent value="TODAY" className="animate-in fade-in slide-in-from-bottom-6 duration-700 m-0">
            {renderList("TODAY")}
          </TabsContent>
          <TabsContent value="UPCOMING" className="animate-in fade-in slide-in-from-bottom-6 duration-700 m-0">
            {renderList("UPCOMING")}
          </TabsContent>
          <TabsContent value="PAST" className="animate-in fade-in slide-in-from-bottom-6 duration-700 m-0">
            {renderList("PAST")}
          </TabsContent>
        </Tabs>
      </div>
      
      {/* Platform Security Footer Badge */}
      <div className="flex justify-center pt-24 pb-12 grayscale opacity-20 hover:opacity-100 hover:grayscale-0 transition-all duration-700">
         <div className="bg-slate-50 px-10 py-6 rounded-[3rem] border border-slate-200 flex items-center gap-10">
            <div className="flex flex-col items-center gap-2">
               <ShieldCheck className="w-6 h-6 text-emerald-500" />
               <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">HIPAA COMPLIANT</span>
            </div>
            <div className="w-px h-10 bg-slate-200" />
            <div className="flex flex-col items-center gap-2">
               <Smartphone className="w-6 h-6 text-blue-500" />
               <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">SIGNAL SYNCED</span>
            </div>
            <div className="w-px h-10 bg-slate-200" />
             <div className="flex flex-col items-center gap-2">
               <Lock className="w-6 h-6 text-amber-500" />
               <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">registry locked</span>
            </div>
         </div>
      </div>
    </div>
  );
}
