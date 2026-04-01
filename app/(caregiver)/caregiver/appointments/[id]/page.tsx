"use client";
import { useEffect, useState, useRef } from "react";
import { 
  Clock, 
  MapPin, 
  CheckCircle2, 
  XCircle, 
  ChevronRight, 
  User, 
  Heart, 
  ClipboardList, 
  Timer,
  Play,
  RotateCcw,
  Check,
  AlertCircle,
  FileText,
  Activity,
  ArrowLeft,
  Search
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useAppointments } from "@/hooks/useAppointments";
import { format, differenceInSeconds, addMinutes, isAfter, isBefore } from "date-fns";
import { cn } from "@/lib/utils";

export default function ActiveAppointmentPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { fetchAppointments, updateAppointmentStatus, loading: hookLoading } = useAppointments();
  const [appointment, setAppointment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Appointment State
  const [isClockingIn, setIsClockingIn] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  
  // Care Note State
  const [summary, setSummary] = useState("");
  const [observations, setObservations] = useState("");
  const [completedTasks, setCompletedTasks] = useState<string[]>([]);

  useEffect(() => {
    const fetchApt = async () => {
      const data = await fetchAppointments({ id: params.id } as any);
      const filtered = data?.find((a: any) => a.id === params.id);
      if (filtered) {
        setAppointment(filtered);
        if (filtered.status === "COMPLETED") router.push("/caregiver/appointments");
      }
      setLoading(false);
    };
    fetchApt();
  }, [params.id]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let interval: any;
    if (appointment?.clockInTime && !appointment.clockOutTime) {
      interval = setInterval(() => {
        const seconds = differenceInSeconds(new Date(), new Date(appointment.clockInTime));
        setElapsedSeconds(seconds > 0 ? seconds : 0);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [appointment?.clockInTime]);

  const handleClockIn = async () => {
    const now = new Date();
    const scheduled = new Date(appointment.scheduledAt);
    const windowStart = addMinutes(scheduled, -30);
    
    if (isBefore(now, windowStart)) {
      return toast.error("You can only clock in within 30 minutes of the scheduled time");
    }

    setIsClockingIn(true);
    const success = await updateAppointmentStatus(appointment.id, undefined, now.toISOString());
    if (success) {
      toast.success("Clocked in successfully");
      const data = await fetchAppointments({ id: params.id } as any);
      setAppointment(data?.find((a: any) => a.id === params.id));
    }
    setIsClockingIn(false);
  };

  const handleToggleTask = (taskDesc: string) => {
    setCompletedTasks(prev => 
      prev.includes(taskDesc) ? prev.filter(t => t !== taskDesc) : [...prev, taskDesc]
    );
  };

  const handleSubmitNote = async () => {
    if (summary.length < 20) {
      return toast.error("Shift summary must be at least 20 characters");
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/care-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appointmentId: appointment.id,
          recipientId: appointment.recipientId,
          summary,
          observations,
          tasksCompleted: completedTasks
        }),
      });

      if (res.ok) {
        toast.success("Shift submitted successfully");
        router.push("/caregiver/appointments");
      } else {
        const err = await res.json();
        toast.error(err.error || "Submission failed");
      }
    } catch (e) {
      toast.error("Failed to submit care note");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatElapsed = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (loading || !appointment) {
    return (
      <div className="max-w-4xl mx-auto space-y-8 p-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 rounded-3xl" />
        <Skeleton className="h-96 rounded-3xl" />
      </div>
    );
  }

  const isClockedIn = !!appointment.clockInTime;

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in duration-700 p-4 pb-24">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-white shadow-sm border border-slate-100">
           <ArrowLeft className="w-5 h-5 text-slate-500" />
        </Button>
        <div className="flex items-center gap-3">
          <Badge className="bg-emerald-50 text-emerald-600 border-emerald-100 px-4 py-1.5 rounded-full font-bold uppercase tracking-widest text-[9px]">
            ACTIVE SESSION
          </Badge>
          <span className="text-[10px] font-bold text-slate-300 uppercase tracking-tighter">#{appointment.id.slice(-6)}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
           {/* Header Info */}
           <Card className="p-8 rounded-[2.5rem] border-slate-100 shadow-2xl shadow-slate-200/20 bg-white">
              <div className="flex items-start justify-between mb-8">
                <div className="flex gap-4">
                  <Avatar className="w-20 h-20 border-4 border-slate-50 shadow-lg">
                    <AvatarFallback className="bg-blue-100 text-blue-600 font-black text-xl">
                      {appointment.recipient.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight leading-none mb-2">{appointment.recipient.name}</h1>
                    <div className="flex items-center gap-2 text-slate-400 font-bold text-[10px] uppercase tracking-widest pl-1">
                      <MapPin className="w-3 h-3" /> {appointment.recipient.address || "No address provided"}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                   <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Scheduled Time</p>
                   <p className="text-sm font-bold text-slate-800">{format(new Date(appointment.scheduledAt), "MMM d, h:mm a")}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                   <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Linked Goal</p>
                   <p className="text-sm font-bold text-slate-800 truncate">{appointment.carePlan?.goal || "Direct Coordination"}</p>
                </div>
              </div>

              {!isClockedIn ? (
                <div className="mt-8">
                   <Button 
                    onClick={handleClockIn} 
                    disabled={isClockingIn}
                    className="w-full h-16 bg-[#10B981] hover:bg-[#10B981]/90 rounded-[1.5rem] font-black text-lg shadow-xl shadow-emerald-500/20 gap-3 active:scale-[0.98] transition-all"
                   >
                     {isClockingIn ? <RotateCcw className="w-6 h-6 animate-spin" /> : <Play className="w-6 h-6" />}
                     Clock In for Session
                   </Button>
                   <p className="text-center mt-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center justify-center gap-1.5">
                     <AlertCircle className="w-3 h-3" /> Enabled 30m prior to start
                   </p>
                </div>
              ) : (
                <div className="mt-8 flex items-center justify-between p-6 bg-emerald-500 rounded-[1.5rem] text-white shadow-xl shadow-emerald-500/20">
                   <div>
                     <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Session Elapsed</p>
                     <p className="text-4xl font-black tabular-nums">{formatElapsed(elapsedSeconds)}</p>
                   </div>
                   <div className="bg-emerald-400/30 p-4 rounded-2xl border border-white/20">
                      <Timer className="w-8 h-8 animate-pulse" />
                   </div>
                </div>
              )}
           </Card>

           {isClockedIn && (
             <>
               {/* Tasks */}
               <div className="space-y-6 animate-in slide-in-from-bottom duration-1000">
                 <h2 className="text-lg font-black text-slate-900 flex items-center gap-2 px-2">
                   <ClipboardList className="w-5 h-5 text-emerald-500" />
                   Coordination Checklist
                 </h2>
                 <div className="space-y-3">
                   {appointment.carePlan?.tasks?.length > 0 ? (
                     appointment.carePlan.tasks.map((task: any) => (
                       <Card key={task.id} className={cn("p-5 rounded-3xl border-slate-100 transition-all cursor-pointer select-none", 
                         completedTasks.includes(task.description) ? "bg-emerald-50/50 border-emerald-100" : "bg-white hover:border-slate-200")}>
                         <div className="flex items-center gap-4">
                           <Checkbox 
                              checked={completedTasks.includes(task.description)} 
                              onCheckedChange={() => handleToggleTask(task.description)}
                              className="w-6 h-6 rounded-lg data-[state=checked]:bg-emerald-500 data-[state=checked]:border-none"
                           />
                           <div className="flex-1">
                             <p className={cn("text-sm font-bold transition-all", 
                               completedTasks.includes(task.description) ? "text-emerald-700/60 line-through" : "text-slate-700")}>
                               {task.description}
                             </p>
                             <Badge variant="ghost" className="p-0 h-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{task.frequency}</Badge>
                           </div>
                         </div>
                       </Card>
                     ))
                   ) : (
                     <Card className="p-8 text-center bg-slate-50/50 border-dashed border-slate-200 rounded-3xl">
                       <p className="text-sm font-bold text-slate-400 italic">No specific tasks linked to this care plan.</p>
                     </Card>
                   )}
                 </div>
               </div>

               {/* Shift Summary */}
               <div className="space-y-6 animate-in slide-in-from-bottom duration-1000 delay-300">
                  <h2 className="text-lg font-black text-slate-900 flex items-center gap-2 px-2">
                    <FileText className="w-5 h-5 text-blue-500" />
                    Shift Conclusion
                  </h2>
                  <Card className="p-8 rounded-[2.5rem] border-slate-100 bg-white shadow-xl shadow-slate-200/10 space-y-8">
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Visit Summary (Required)</Label>
                      <Textarea 
                         placeholder="Describe your activities, interactions, and any immediate actions taken during this visit..." 
                         value={summary}
                         onChange={e => setSummary(e.target.value)}
                         className="min-h-[150px] rounded-[1.5rem] border-slate-100 focus:ring-emerald-100 resize-none p-5 text-sm"
                      />
                      <p className={cn("text-[9px] font-bold text-right tracking-widest", summary.length >= 20 ? "text-emerald-500" : "text-slate-300")}>
                        {summary.length} / 20 CHARACTERS
                      </p>
                    </div>

                    <div className="space-y-3">
                      <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Clinical Observations</Label>
                      <Textarea 
                         placeholder="Any changes in behavior, health status, or concerns for the guardian?" 
                         value={observations}
                         onChange={e => setObservations(e.target.value)}
                         className="min-h-[100px] rounded-[1.5rem] border-slate-100 focus:ring-emerald-100 resize-none p-5 text-sm"
                      />
                    </div>

                    <Button 
                      onClick={handleSubmitNote}
                      disabled={isSubmitting}
                      className="w-full h-16 bg-slate-900 hover:bg-slate-800 rounded-[1.5rem] font-black text-lg shadow-2xl shadow-slate-900/10 gap-3 transition-all active:scale-[0.98]"
                    >
                      {isSubmitting ? <RotateCcw className="w-6 h-6 animate-spin" /> : <CheckCircle2 className="w-6 h-6 text-emerald-400" />}
                      Clock Out & Submit Session
                    </Button>
                  </Card>
               </div>
             </>
           )}
        </div>

        <div className="space-y-8">
           <Card className="p-6 rounded-3xl border-slate-100 shadow-xl shadow-slate-200/20 bg-white sticky top-24">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Activity className="w-3 h-3 text-emerald-500" /> Live Telemetry
              </h4>
              <div className="space-y-4">
                <div>
                   <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest mb-1">Current Device Time</p>
                   <p className="text-xl font-black text-slate-800 tabular-nums">{format(currentTime, "HH:mm:ss")}</p>
                </div>
                <div className="pt-4 border-t border-slate-50">
                   <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest mb-2">Checklist Progress</p>
                   <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-[#10B981] transition-all duration-700" 
                        style={{ width: `${appointment.carePlan?.tasks?.length > 0 ? (completedTasks.length / appointment.carePlan.tasks.length) * 100 : 0}%` }} 
                      />
                   </div>
                   <p className="text-[9px] font-black text-[#10B981] mt-2 block text-right">{completedTasks.length} OF {appointment.carePlan?.tasks?.length || 0} TASKS</p>
                </div>
              </div>
           </Card>
        </div>
      </div>
    </div>
  );
}
