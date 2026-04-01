"use client";
import { useState, useEffect } from "react";
import { 
  History, 
  Clock, 
  UserCheck, 
  CalendarDays, 
  Activity, 
  FileText,
  BadgeInfo,
  CalendarCheck,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  MapPin,
  ClipboardList,
  CheckCircle2,
  Stethoscope,
  Filter
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppointments, AppointmentWithDetails } from "@/hooks/useAppointments";
import { format, differenceInMinutes, parseISO, isWithinInterval, startOfDay, endOfDay } from "date-fns";
import { cn } from "@/lib/utils";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function CaregiverHistoryPage() {
  const { appointments, fetchAppointments, loading } = useAppointments();
  const [expandedNote, setExpandedNote] = useState<string | null>(null);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  useEffect(() => {
    fetchAppointments({ status: "COMPLETED" } as any);
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto space-y-10 p-4">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1,2,3].map(i => <Skeleton key={i} className="h-40 rounded-3xl" />)}
        </div>
        <Skeleton className="h-[600px] w-full rounded-3xl" />
      </div>
    );
  }

  const filteredHistory = appointments.filter(apt => {
    if (!fromDate && !toDate) return true;
    const date = new Date(apt.scheduledAt);
    const start = fromDate ? startOfDay(new Date(fromDate)) : new Date(0);
    const end = toDate ? endOfDay(new Date(toDate)) : new Date(8640000000000000);
    return isWithinInterval(date, { start, end });
  });

  // Stats
  const totalMinutes = filteredHistory.reduce((acc, apt) => {
    if (apt.clockInTime && apt.clockOutTime) {
      return acc + differenceInMinutes(new Date(apt.clockOutTime), new Date(apt.clockInTime));
    }
    return acc + (apt.durationMins || 0);
  }, 0);
  const uniqueDays = new Set(filteredHistory.map(a => format(new Date(a.scheduledAt), "yyyy-MM-dd"))).size;

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in duration-700 p-4 pb-24">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="bg-slate-900 p-3 rounded-2xl shadow-sm ring-1 ring-white/10">
            <History className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight leading-none mb-1">Shift Registry</h1>
            <p className="text-sm text-slate-500 font-medium">Verify your full professional coordination and clinical legacies</p>
          </div>
        </div>
        <div className="flex bg-white p-2 rounded-2xl border border-slate-100 gap-4 shadow-sm items-center">
           <div className="flex items-center gap-2">
              <span className="text-[10px] font-black text-slate-400 p-2 uppercase tracking-widest">From</span>
              <Input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} className="h-10 border-none bg-slate-50 rounded-xl text-xs font-bold" />
           </div>
           <div className="flex items-center gap-2">
              <span className="text-[10px] font-black text-slate-400 p-2 uppercase tracking-widest">To</span>
              <Input type="date" value={toDate} onChange={e => setToDate(e.target.value)} className="h-10 border-none bg-slate-50 rounded-xl text-xs font-bold" />
           </div>
           <Button variant="ghost" size="icon" onClick={() => {setFromDate(""); setToDate("");}} className="rounded-xl h-10 w-10 text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-colors">
              <Filter className="w-4 h-4" />
           </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-8 rounded-[2.5rem] border-slate-100 bg-white shadow-xl shadow-slate-200/20 flex flex-col justify-between group hover:shadow-2xl transition-all duration-300">
           <div className="flex justify-between items-start mb-6">
              <div className="bg-emerald-50 p-4 rounded-[1.5rem] shadow-sm"><CheckCircle2 className="w-8 h-8 text-emerald-500" /></div>
              <Badge variant="ghost" className="font-black text-[9px] uppercase tracking-widest">Completed Sessions</Badge>
           </div>
           <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 mb-1">Professional Total</p>
              <h3 className="text-4xl font-black text-slate-900 leading-none">{filteredHistory.length}</h3>
           </div>
        </Card>
        <Card className="p-8 rounded-[2.5rem] border-slate-100 bg-white shadow-xl shadow-slate-200/20 flex flex-col justify-between group hover:shadow-2xl transition-all duration-300">
           <div className="flex justify-between items-start mb-6">
              <div className="bg-blue-50 p-4 rounded-[1.5rem] shadow-sm"><Activity className="w-8 h-8 text-blue-500" /></div>
              <Badge variant="ghost" className="font-black text-[9px] uppercase tracking-widest">Clinical Hours</Badge>
           </div>
           <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 mb-1">Legacy Duration</p>
              <h3 className="text-4xl font-black text-slate-900 leading-none">{(totalMinutes / 60).toFixed(1)} <span className="text-xs font-bold text-slate-300">HRS</span></h3>
           </div>
        </Card>
        <Card className="p-8 rounded-[2.5rem] border-slate-100 bg-white shadow-xl shadow-slate-200/20 flex flex-col justify-between group hover:shadow-2xl transition-all duration-300">
           <div className="flex justify-between items-start mb-6">
              <div className="bg-purple-50 p-4 rounded-[1.5rem] shadow-sm"><CalendarDays className="w-8 h-8 text-purple-500" /></div>
              <Badge variant="ghost" className="font-black text-[9px] uppercase tracking-widest">Participation Days</Badge>
           </div>
           <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 mb-1">Unique Workdays</p>
              <h3 className="text-4xl font-black text-slate-900 leading-none">{uniqueDays} <span className="text-xs font-bold text-slate-300">DAYS</span></h3>
           </div>
        </Card>
      </div>

      {/* History Table */}
      <Card className="rounded-[3rem] border-slate-100 bg-white shadow-2xl shadow-slate-200/40 p-10 overflow-hidden relative">
        <h3 className="text-xl font-black text-slate-900 mb-8 px-2 flex items-center gap-3">
           <FileText className="w-6 h-6 text-emerald-500" /> Professional Coordination Registry
        </h3>
        <div className="rounded-2xl border border-slate-50 overflow-hidden">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow className="border-slate-100 hover:bg-transparent">
                <TableHead className="text-[11px] font-black text-slate-400 p-6 uppercase tracking-widest">Recipient</TableHead>
                <TableHead className="text-[11px] font-black text-slate-400 p-6 uppercase tracking-widest text-center">Session Date</TableHead>
                <TableHead className="text-[11px] font-black text-slate-400 p-6 uppercase tracking-widest text-center">Clock Telemetry</TableHead>
                <TableHead className="text-[11px] font-black text-slate-400 p-6 uppercase tracking-widest text-center">Clinical Note</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredHistory.length === 0 ? (
                <TableRow>
                   <TableCell colSpan={4} className="py-32 text-center">
                      <AlertCircle className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                      <p className="text-sm font-bold text-slate-300 italic">No coordinated sessions match these filters.</p>
                   </TableCell>
                </TableRow>
              ) : (
                filteredHistory.map((apt: any) => (
                  <>
                    <TableRow key={apt.id} className="border-slate-50 hover:bg-slate-50/20 transition-colors">
                      <TableCell className="p-6">
                        <div className="flex items-center gap-4">
                           <Avatar className="w-10 h-10 rounded-full border-2 border-white shadow-sm ring-1 ring-slate-100">
                             <AvatarFallback className="bg-blue-50 text-blue-600 font-bold text-xs">{apt.recipient.name.charAt(0)}</AvatarFallback>
                           </Avatar>
                           <div>
                              <p className="text-sm font-black text-slate-800 leading-tight mb-1">{apt.recipient.name}</p>
                              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Recip. Entry Access</p>
                           </div>
                        </div>
                      </TableCell>
                      <TableCell className="p-6 text-center">
                        <p className="text-sm font-bold text-slate-900 mb-1">{format(new Date(apt.scheduledAt), "MMM d, yyyy")}</p>
                        <p className="text-[9px] font-black px-2 py-0.5 bg-slate-100 rounded-md text-slate-500 uppercase inline-block">{format(new Date(apt.scheduledAt), "h:mm a")}</p>
                      </TableCell>
                      <TableCell className="p-6">
                         <div className="flex flex-col items-center gap-2">
                           <div className="flex items-center gap-3">
                              <Badge className="bg-emerald-50 text-emerald-600 border-none font-bold text-[8px] uppercase tracking-widest">IN: {apt.clockInTime ? format(new Date(apt.clockInTime), "HH:mm") : "--:--"}</Badge>
                              <Badge className="bg-rose-50 text-rose-600 border-none font-bold text-[8px] uppercase tracking-widest">OUT: {apt.clockOutTime ? format(new Date(apt.clockOutTime), "HH:mm") : "--:--"}</Badge>
                           </div>
                           <p className="text-[9px] font-bold text-slate-300 tabular-nums uppercase">{apt.durationMins} MINS RECORDED</p>
                         </div>
                      </TableCell>
                      <TableCell className="p-6 text-center">
                        {apt.careNote ? (
                           <Button 
                             onClick={() => setExpandedNote(expandedNote === apt.id ? null : apt.id)}
                             variant="ghost" 
                             className={cn("rounded-xl h-10 px-5 font-black text-blue-600 hover:bg-blue-50 gap-2 border border-blue-50 transition-all", 
                               expandedNote === apt.id && "bg-blue-600 text-white hover:bg-blue-700 border-none")}
                           >
                              {expandedNote === apt.id ? "Hide Summary" : "Expand Note"}
                              {expandedNote === apt.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                           </Button>
                        ) : (
                          <Badge variant="ghost" className="text-[8px] font-bold opacity-30 italic">NO LOG PROVIDED</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                    {expandedNote === apt.id && (
                       <TableRow className="bg-blue-500/[0.02] hover:bg-blue-500/[0.04]">
                          <TableCell colSpan={4} className="p-0 border-none">
                             <div className="p-10 animate-in slide-in-from-top-4 duration-500 space-y-10">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                   <div className="space-y-4">
                                      <Label className="text-[10px] font-black text-emerald-500 uppercase tracking-widest px-1 ml-1 flex items-center gap-2">
                                         <Activity className="w-3 h-3" /> Visit Summary
                                      </Label>
                                      <p className="text-sm text-slate-600 leading-relaxed font-bold bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm border-t-4 border-t-emerald-400">
                                         "{apt.careNote.summary}"
                                      </p>
                                   </div>
                                   <div className="space-y-4">
                                      <Label className="text-[10px] font-black text-amber-500 uppercase tracking-widest px-1 ml-1 flex items-center gap-2">
                                         <AlertCircle className="w-3 h-3" /> Clinical Observations
                                      </Label>
                                      <div className="text-xs text-amber-800 leading-relaxed font-bold bg-amber-50/70 p-6 rounded-[2.5rem] border border-amber-100 flex gap-4">
                                         <Stethoscope className="w-5 h-5 text-amber-500 shrink-0" />
                                         {apt.careNote.observations || "No clinical anomalies observed."}
                                      </div>
                                   </div>
                                </div>
                                <div className="space-y-4">
                                   <Label className="text-[10px] font-black text-blue-500 uppercase tracking-widest px-1 ml-1 flex items-center gap-2">
                                      <ClipboardList className="w-3 h-3" /> Objective Task Tracking
                                   </Label>
                                   <div className="flex flex-wrap gap-3">
                                      {apt.careNote.tasksCompleted.map((task: string, i: number) => (
                                        <div key={i} className="flex items-center gap-3 bg-white p-3 px-5 rounded-2xl border border-blue-50 shadow-sm">
                                           <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                           <span className="text-[10px] font-black text-slate-700 uppercase tracking-tight">{task}</span>
                                        </div>
                                      ))}
                                      {apt.careNote.tasksCompleted.length === 0 && (
                                        <p className="text-[10px] font-bold text-slate-400 uppercase italic">No specific objectives logged.</p>
                                      )}
                                   </div>
                                </div>
                             </div>
                          </TableCell>
                       </TableRow>
                    )}
                  </>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
      
      <div className="bg-slate-900 p-10 rounded-[3.5rem] border border-white/10 flex flex-col md:flex-row items-center gap-10 text-center md:text-left relative overflow-hidden">
         <div className="absolute top-0 left-0 w-full h-full bg-blue-500/10 pointer-events-none" />
         <div className="bg-white/10 p-6 rounded-[2rem] backdrop-blur-3xl border border-white/10 shadow-2xl">
            <BadgeInfo className="w-10 h-10 text-blue-400" />
         </div>
         <div className="flex-1">
            <h3 className="text-2xl font-black text-white mb-2 leading-none tracking-tight">Professional Clinical Registry</h3>
            <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-3xl italic">
               This registry contains a verified audit of your coordinated care sessions. Clock-in and clock-out telemetry is secured using precision device coordination. These records form the clinical legacy of your professional healthcare coordination. 
            </p>
         </div>
      </div>
    </div>
  );
}
