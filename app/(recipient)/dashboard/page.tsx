"use client";
import { 
  CalendarDays, 
  History, 
  CheckCircle2, 
  User, 
  ChevronRight, 
  MapPin, 
  Heart, 
  ClipboardList, 
  Clock, 
  Target,
  FileText,
  AlertCircle,
  Activity,
  ArrowRight,
  Stethoscope
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useRecipientData } from "@/hooks/useRecipientData";
import { useRouter } from "next/navigation";
import { format, isBefore } from "date-fns";
import { cn } from "@/lib/utils";
import Link from "next/link";

const STATUS_THEMES: Record<string, { bg: string; text: string; dot: string }> = {
  PENDING: { bg: "bg-amber-50", text: "text-amber-600", dot: "bg-amber-500" },
  CONFIRMED: { bg: "bg-emerald-50", text: "text-emerald-600", dot: "bg-emerald-500" },
  COMPLETED: { bg: "bg-slate-50", text: "text-slate-500", dot: "bg-slate-400" },
};

export default function RecipientDashboard() {
  const router = useRouter();
  const { data, loading, notLinked } = useRecipientData();

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto space-y-12 p-4">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1,2,3].map(i => <Skeleton key={i} className="h-40 rounded-[2.5rem]" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
           <Skeleton className="h-[500px] rounded-[3rem]" />
           <Skeleton className="h-[500px] rounded-[3rem]" />
        </div>
      </div>
    );
  }

  if (notLinked) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center p-8 max-w-lg mx-auto animate-in zoom-in-95 duration-700">
        <div className="bg-blue-50 p-8 rounded-[3rem] mb-8 ring-1 ring-blue-100 shadow-xl shadow-blue-500/5">
          <AlertCircle className="w-16 h-16 text-[#1B4FD8]" />
        </div>
        <h1 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">Account Restricted</h1>
        <p className="text-slate-500 font-medium leading-relaxed mb-10">Your guardian hasn't linked your account to your recipient profile yet. Please contact your coordinator to enable your care dashboard access.</p>
        <Button variant="outline" onClick={() => router.push("/")} className="rounded-2xl h-12 px-8 font-bold border-blue-100 text-[#1B4FD8] bg-white">
          Return Home
        </Button>
      </div>
    );
  }

  const { recipient, upcomingApts, totalVisits, activeCaregivers, recentNotes } = data!;
  const nextAppointment = upcomingApts[0];

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in duration-1000 p-4 pb-24">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Welcome, {recipient.name}</h1>
          <p className="text-slate-500 font-medium flex items-center gap-2">
            <Badge variant="outline" className="text-[10px] font-bold border-blue-100 text-[#1B4FD8] uppercase px-3 py-0 h-5">RECIPIENT PORTAL</Badge>
            • Your health coordination summary for today
          </p>
        </div>
        <Link href="/appointments" className="contents">
          <Button className="bg-[#1B4FD8] hover:bg-[#1B4FD8]/90 rounded-2xl h-12 px-6 font-black tracking-tight gap-2 shadow-xl shadow-blue-500/20 active:scale-[0.98] transition-all">
            <CalendarDays className="w-5 h-5" /> All Sessions
          </Button>
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-8 rounded-[2.5rem] border-none bg-blue-600 text-white shadow-xl shadow-blue-500/20 relative overflow-hidden group">
           <CalendarDays className="absolute -bottom-4 -right-4 w-32 h-32 opacity-10 rotate-12 group-hover:scale-110 transition-transform duration-700" />
           <p className="text-xs font-black uppercase tracking-widest opacity-60 mb-1">Upcoming Appointments</p>
           <h3 className="text-4xl font-black mb-3">{upcomingApts.length}</h3>
           <Badge className="bg-white/10 text-white border-transparent backdrop-blur-md px-3 font-bold rounded-lg text-[10px]">
             {nextAppointment ? `Next: ${format(new Date(nextAppointment.scheduledAt), "MMM d")}` : "No scheduled visits"}
           </Badge>
        </Card>
        <Card className="p-8 rounded-[2.5rem] border-none bg-emerald-500 text-white shadow-xl shadow-emerald-500/20 relative overflow-hidden group">
           <History className="absolute -bottom-4 -right-4 w-32 h-32 opacity-10 -rotate-12 group-hover:scale-110 transition-transform duration-700" />
           <p className="text-xs font-black uppercase tracking-widest opacity-60 mb-1">Total Visits</p>
           <h3 className="text-4xl font-black mb-3">{totalVisits}</h3>
           <Badge className="bg-white/10 text-white border-transparent backdrop-blur-md px-3 font-bold rounded-lg text-[10px]">
             COMPLETED COORDINATION
           </Badge>
        </Card>
        <Card className="p-8 rounded-[2.5rem] border-none bg-slate-900 text-white shadow-xl shadow-slate-900/10 relative overflow-hidden group">
           <Stethoscope className="absolute -bottom-4 -right-4 w-32 h-32 opacity-10 rotate-12 group-hover:scale-110 transition-transform duration-700" />
           <p className="text-xs font-black uppercase tracking-widest opacity-60 mb-1">Active Caregivers</p>
           <h3 className="text-4xl font-black mb-3">{activeCaregivers}</h3>
           <Badge className="bg-white/10 text-white border-transparent backdrop-blur-md px-3 font-bold rounded-lg text-[10px]">
             CURRENT CARE TEAM
           </Badge>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
        {/* Next Appointments List */}
        <div className="lg:col-span-2 space-y-8">
           <h2 className="text-xl font-black text-slate-900 flex items-center justify-between px-2">
             <span className="flex items-center gap-2.5">
               <Activity className="w-5 h-5 text-blue-600" /> Next Sessions
             </span>
             <ChevronRight className="w-5 h-5 text-slate-300" />
           </h2>
           <div className="space-y-4">
             {upcomingApts.length === 0 ? (
                <div className="py-20 text-center bg-white rounded-[3rem] border border-dashed border-slate-100 opacity-60">
                   <p className="text-sm font-bold text-slate-400 italic">No scheduled upcoming sessions.</p>
                </div>
             ) : (
               upcomingApts.map((apt: any) => (
                <Card key={apt.id} className="p-6 rounded-[2.5rem] border-slate-100 bg-white hover:shadow-xl hover:shadow-slate-200/40 transition-all group">
                   <div className="flex items-center gap-5">
                      <Avatar className="w-16 h-16 border-4 border-slate-50 shadow-md">
                        <AvatarImage src={apt.caregiver.image} />
                        <AvatarFallback className="bg-emerald-50 text-emerald-600 font-bold">{apt.caregiver.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                           <h4 className="text-base font-black text-slate-900 font-sans tracking-tight">{apt.caregiver.name}</h4>
                           <Badge className={cn("px-2.5 py-0.5 rounded-lg font-bold uppercase tracking-widest text-[8px] border-none",
                             STATUS_THEMES[apt.status].bg, STATUS_THEMES[apt.status].text)}>
                             {apt.status}
                           </Badge>
                        </div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                          <Clock className="w-3 h-3 text-blue-500" /> {format(new Date(apt.scheduledAt), "EEEE, MMM d @ h:mm a")}
                        </p>
                      </div>
                   </div>
                </Card>
               ))
             )}
           </div>
        </div>

        {/* Recent Care Notes */}
        <div className="lg:col-span-3 space-y-8">
           <h2 className="text-xl font-black text-slate-900 flex items-center justify-between px-2">
             <span className="flex items-center gap-2.5">
               <FileText className="w-5 h-5 text-emerald-500" /> Latest Session Logs
             </span>
             <Link href="/care-notes" className="text-xs font-bold text-blue-600 hover:underline">See All Notifications</Link>
           </h2>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {recentNotes.length === 0 ? (
                <Card className="col-span-full py-20 text-center bg-slate-50/50 rounded-[3rem] border border-dashed border-slate-200 opacity-60">
                   <p className="text-sm font-bold text-slate-400 italic">No session logs submitted yet.</p>
                </Card>
              ) : (
                recentNotes.map((note: any) => (
                  <Card key={note.id} className="p-8 rounded-[3rem] border-slate-100 bg-white flex flex-col justify-between hover:shadow-2xl hover:shadow-slate-200/40 transition-all border-t-4 border-t-emerald-400">
                    <div>
                      <div className="flex items-center gap-3 mb-6">
                        <Avatar className="w-10 h-10 border-2 border-slate-50 ring-1 ring-slate-100 shadow-sm">
                          <AvatarImage src={note.caregiver.image} />
                          <AvatarFallback className="bg-emerald-50 text-emerald-600 font-bold">{note.caregiver.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-black text-slate-900 leading-none">{note.caregiver.name}</p>
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Logged {format(new Date(note.createdAt), "MMM d")}</p>
                        </div>
                      </div>
                      <p className="text-xs text-slate-500 font-medium leading-relaxed italic mb-6">
                        "{note.summary.slice(0, 100)}..."
                      </p>
                    </div>
                    <Link href="/care-notes" className="contents">
                      <Button variant="ghost" className="w-full rounded-2xl h-11 font-bold text-blue-600 hover:bg-blue-50/50 gap-2 border border-blue-50">
                        View Note <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </Card>
                ))
              )}
           </div>
        </div>
      </div>

      {/* Recipient Safety Banner */}
      <div className="bg-slate-900 p-8 rounded-[3rem] border border-white/10 flex flex-col md:flex-row items-center gap-8 text-center md:text-left relative overflow-hidden">
         <div className="absolute top-0 left-0 w-full h-full bg-blue-500/10 pointer-events-none" />
         <div className="bg-white/10 p-5 rounded-[2rem] backdrop-blur-xl border border-white/20">
            <Heart className="w-10 h-10 text-emerald-400 animate-pulse" />
         </div>
         <div className="flex-1">
            <h3 className="text-xl font-black text-white mb-2 leading-none">Your Care Journey at a Glance</h3>
            <p className="text-slate-400 text-sm font-medium">Coordinate directly with your care team. Your historical visit data and logs are always accessible for review.</p>
         </div>
         <div className="flex gap-4">
            <Link href="/history" className="contents">
               <Button className="rounded-2xl h-14 px-8 bg-blue-600 hover:bg-blue-700 font-black tracking-tight text-white shadow-xl shadow-blue-500/20">History Overview</Button>
            </Link>
         </div>
      </div>
    </div>
  );
}
