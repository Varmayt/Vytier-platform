"use client";
import { useEffect, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { 
  Calendar as CalendarIcon, 
  Plus, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  MoreVertical, 
  ChevronRight, 
  ClipboardList, 
  User, 
  ChevronLeft, 
  CalendarCheck,
  AlertCircle,
  XCircle,
  CheckCircle2,
  Phone,
  Activity,
  UserPlus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { useAppointments } from "@/hooks/useAppointments";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { Skeleton } from "@/components/ui/skeleton";
import { format, addMinutes } from "date-fns";
import { cn } from "@/lib/utils";
import Link from "next/link";

const STATUS_COLORS: Record<string, { bg: string; border: string; text: string; dot: string }> = {
  PENDING: { bg: "bg-amber-50", border: "border-amber-100", text: "text-amber-600", dot: "bg-amber-500" },
  CONFIRMED: { bg: "bg-emerald-50", border: "border-emerald-100", text: "text-emerald-600", dot: "bg-emerald-500" },
  REJECTED: { bg: "bg-red-50", border: "border-red-100", text: "text-red-600", dot: "bg-red-500" },
  CANCELLED: { bg: "bg-slate-50", border: "border-slate-100", text: "text-slate-400", dot: "bg-slate-300" },
  COMPLETED: { bg: "bg-slate-50", border: "border-slate-100", text: "text-slate-500", dot: "bg-slate-600" },
};

export default function SchedulingPage() {
  const router = useRouter();
  const { user } = useUser();
  const { appointments, fetchAppointments, loading, updateAppointmentStatus } = useAppointments();
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const calendarEvents = appointments.map(apt => ({
    id: apt.id,
    title: `${apt.recipient.name} x ${apt.caregiver.name}`,
    start: apt.scheduledAt,
    end: addMinutes(new Date(apt.scheduledAt), apt.durationMins).toISOString(),
    backgroundColor: STATUS_COLORS[apt.status].dot === "bg-slate-300" ? "#e2e8f0" : 
                    STATUS_COLORS[apt.status].dot === "bg-amber-500" ? "#F59E0B" :
                    STATUS_COLORS[apt.status].dot === "bg-emerald-500" ? "#10B981" :
                    STATUS_COLORS[apt.status].dot === "bg-red-500" ? "#EF4444" : "#94A3B8",
    borderColor: "transparent",
    extendedProps: apt
  }));

  const handleEventClick = (info: any) => {
    setSelectedEvent(info.event.extendedProps);
    setIsSheetOpen(true);
  };

  const handleCancelAppointment = async (id: string) => {
    const success = await updateAppointmentStatus(id, "CANCELLED");
    if (success) {
      setIsSheetOpen(false);
      fetchAppointments();
    }
  };

  if (loading && appointments.length === 0) {
    return (
      <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in duration-1000 p-8 pt-4">
        <div className="bg-white p-10 rounded-[4rem] border border-slate-100 shadow-sm flex justify-between items-center">
           <div className="space-y-3">
              <Skeleton className="h-10 w-64 rounded-2xl" />
              <Skeleton className="h-4 w-48 rounded-lg" />
           </div>
           <Skeleton className="h-14 w-60 rounded-3xl" />
        </div>
        <Skeleton className="h-[600px] w-full rounded-[4rem] shadow-sm" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 p-8 pt-4">
      {/* Header Section */}
      <div className="bg-white p-10 rounded-[4rem] border border-slate-100 shadow-xl shadow-slate-200/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-10 relative overflow-hidden group"></div>
        <div className="absolute top-0 right-0 p-12 opacity-[0.015] pointer-events-none group-hover:scale-110 transition-transform"><Activity className="w-24 h-24" /></div>
        <div className="flex items-center gap-8">
          <div className="bg-blue-600/10 p-6 rounded-[2.5rem] shadow-inner ring-1 ring-blue-500/20 group-hover:scale-110 transition-transform duration-500">
            <CalendarCheck className="w-10 h-10 text-blue-600" />
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter leading-none uppercase">Care Calendar</h1>
            <p className="text-[12px] font-black text-slate-400 uppercase tracking-widest italic">Coordinate and track shift missions with your regional care teams</p>
          </div>
        </div>
        <Link href="/scheduling/book" className="contents">
          <Button className="bg-blue-600 hover:bg-blue-700 h-16 px-10 rounded-[2.5rem] font-black text-white flex items-center gap-4 shadow-2xl shadow-blue-500/30 transition-all hover:-translate-y-1 active:scale-95 group">>
            <Plus className="w-7 h-7 group-hover:rotate-90 transition-transform" />
            Book Shift Node
          </Button>
        </Link>
      </div>

      {appointments.length === 0 ? (
        <Card className="flex flex-col items-center justify-center p-32 text-center bg-white rounded-[5rem] border border-slate-100 shadow-3xl shadow-slate-200/40 relative overflow-hidden group border-dashed">
          <div className="absolute top-0 right-0 p-40 opacity-[0.01] pointer-events-none group-hover:scale-[2] transition-transform duration-[3000ms]"><CalendarIcon className="w-64 h-64" /></div>
          <div className="bg-blue-50 p-12 rounded-[4rem] mb-10 shadow-inner relative group-hover:scale-110 transition-transform">
             <div className="absolute inset-0 bg-blue-400/10 rounded-[4rem] blur-3xl animate-pulse" />
             <CalendarIcon className="w-20 h-20 text-blue-600 relative z-10" />
          </div>
          <h2 className="text-4xl font-black text-slate-900 mb-4 tracking-tighter uppercase leading-none">Calendar Inactive</h2>
          <p className="text-slate-400 font-bold text-sm max-w-sm mb-12 uppercase tracking-widest italic leading-relaxed">
             No appointments logged. Initiate your first care coordination booking to populate the regional shift registry.
          </p>
          <Link href="/scheduling/book" className="contents">
            <Button className="bg-slate-900 hover:bg-black h-16 px-12 rounded-3xl font-black text-xl text-white shadow-2xl shadow-slate-900/30 transition-all active:scale-95 group">>
              Start Booking Wizard <ChevronRight className="w-6 h-6 ml-3 group-hover:translate-x-2 transition-transform" />
            </Button>
          </Link>
        </Card>
      ) : (
        <Card className="p-12 rounded-[4.5rem] border-slate-100 shadow-3xl shadow-slate-200/40 bg-white overflow-hidden group/card relative">
          <div className="absolute inset-x-0 h-2 bg-gradient-to-r from-blue-500 via-emerald-500 to-rose-500 top-0 opacity-20" />
          <div className="scheduling-calendar">
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              headerToolbar={{
                left: "prev,next today",
                center: "title",
                right: "dayGridMonth,timeGridWeek,timeGridDay"
              }}
              events={calendarEvents}
              eventClick={handleEventClick}
              height="auto"
              eventClassNames="rounded-xl shadow-lg border-none font-black text-[10px] p-1.5 cursor-pointer hover:scale-[1.05] transition-all hover:z-20 uppercase tracking-tighter"
              dayMaxEvents={true}
            />
          </div>
        </Card>
      )}

      {/* Persistence Station Detail */}
      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent className="sm:max-w-xl w-full overflow-y-auto rounded-l-[4rem] p-12 border-none shadow-3xl bg-white selection:bg-blue-100">
          {selectedEvent && (
            <div className="space-y-12 animate-in slide-in-from-right-12 duration-700">
              <SheetHeader>
                <div className="flex items-center justify-between mb-2">
                  <Badge className={cn("px-5 h-10 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] border-none flex items-center gap-3 shadow-xl", 
                    STATUS_COLORS[selectedEvent.status].bg, 
                    STATUS_COLORS[selectedEvent.status].text)}>
                    <div className={cn("w-2 h-2 rounded-full animate-pulse", STATUS_COLORS[selectedEvent.status].dot)} />
                    Station Status: {selectedEvent.status}
                  </Badge>
                  <span className="text-[11px] font-black text-slate-300 uppercase tracking-tighter italic">REGISTRY_NODE_{selectedEvent.id.slice(-6)}</span>
                </div>
                <SheetTitle className="text-4xl font-black text-slate-900 leading-none tracking-tighter uppercase mb-2">Session Integrity</SheetTitle>
                <p className="text-[12px] font-black text-slate-400 uppercase tracking-widest italic">Regional shift coordination details</p>
              </SheetHeader>

              <div className="space-y-10">
                <div className="grid grid-cols-2 gap-8">
                  <Card className="p-8 flex flex-col items-center text-center bg-emerald-50/50 border-emerald-100/50 rounded-[3rem] shadow-inner relative group/avatar">
                    <Avatar className="w-20 h-20 mb-4 border-8 border-white shadow-2xl group-hover/avatar:scale-110 transition-transform duration-500 ring-1 ring-emerald-100">
                      <AvatarImage src={selectedEvent.caregiver.image} />
                      <AvatarFallback className="bg-emerald-600 text-white font-black text-2xl">
                        {selectedEvent.caregiver.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1 italic">Caregiver Hub</p>
                    <p className="text-lg font-black text-slate-900 uppercase leading-none tracking-tight">{selectedEvent.caregiver.name}</p>
                  </Card>
                  <Card className="p-8 flex flex-col items-center text-center bg-blue-50/50 border-blue-100/50 rounded-[3rem] shadow-inner relative group/avatar">
                    <Avatar className="w-20 h-20 mb-4 border-8 border-white shadow-2xl group-hover/avatar:scale-110 transition-transform duration-500 ring-1 ring-blue-100">
                      <AvatarFallback className="bg-blue-600 text-white font-black text-2xl">
                        {selectedEvent.recipient.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1 italic">Recipient Node</p>
                    <p className="text-lg font-black text-slate-900 uppercase leading-none tracking-tight">{selectedEvent.recipient.name}</p>
                  </Card>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center gap-6 p-8 bg-slate-50 rounded-[3rem] border border-slate-100 shadow-inner group/info">
                    <div className="bg-white p-4 rounded-2xl shadow-xl group-hover/info:rotate-12 transition-transform"><Clock className="w-7 h-7 text-amber-500" /></div>
                    <div className="flex-1">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-1">Shift Duration Telemetry</p>
                      <p className="text-xl font-black text-slate-900 uppercase tabular-nums tracking-tighter">
                         {format(new Date(selectedEvent.scheduledAt), "MMMM d • h:mm a")}
                      </p>
                      <p className="text-[11px] font-bold text-slate-400 mt-1 uppercase">Coordinate Interval: {selectedEvent.durationMins} MINS</p>
                    </div>
                  </div>
                  {selectedEvent.carePlan && (
                    <div className="flex items-center gap-6 p-8 bg-white border border-blue-100/50 rounded-[3rem] shadow-2xl shadow-blue-500/5 group/info relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none group-hover:scale-110 transition-transform"><ClipboardList className="w-24 h-24" /></div>
                      <div className="bg-blue-600 p-4 rounded-2xl shadow-xl group-hover/info:rotate-12 transition-transform"><ClipboardList className="w-7 h-7 text-white" /></div>
                      <div>
                        <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest italic mb-1">Regional Care Mission</p>
                        <p className="text-xl font-black text-slate-900 uppercase tracking-tighter leading-none">{selectedEvent.carePlan.goal}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <Label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1 ml-2 flex items-center gap-2">
                     <Activity className="w-4 h-4 text-emerald-500" /> Session Intelligence
                  </Label>
                  <p className="bg-slate-50 p-8 rounded-[3rem] text-[13px] text-slate-500 font-bold leading-relaxed border border-dashed border-slate-200 italic shadow-inner">
                    {selectedEvent.notes || "Operational coordination note empty. Registry synchronized successfully."}
                  </p>
                </div>
              </div>

              <div className="pt-10 border-t border-slate-100 flex flex-col gap-4">
                {selectedEvent.status === "CONFIRMED" && (
                  <Button onClick={() => handleCancelAppointment(selectedEvent.id)} className="w-full rounded-[2.5rem] h-20 bg-rose-600 hover:bg-rose-700 text-white font-black text-xl gap-4 shadow-3xl shadow-rose-500/20 group transition-all active:scale-95">
                    <XCircle className="w-7 h-7 group-hover:rotate-90 transition-transform" /> 
                    Force Session Termination
                  </Button>
                )}
                <Button variant="ghost" className="w-full h-16 rounded-[2rem] bg-slate-50 text-slate-400 font-black uppercase tracking-widest hover:bg-white hover:text-blue-600 hover:border-blue-100 transition-all gap-3 group">
                   Audit Closed <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      <style jsx global>{`
        .scheduling-calendar .fc { --fc-border-color: #f1f5f9; --fc-event-text-color: #fff; }
        .scheduling-calendar .fc-toolbar-title { font-size: 2rem !important; font-weight: 900 !important; color: #0f172a; text-transform: uppercase; tracking: -0.05em; margin-bottom: 20px; }
        .scheduling-calendar .fc-button { background: #fff !important; border: 2px solid #f1f5f9 !important; color: #64748b !important; font-weight: 900 !important; border-radius: 1.5rem !important; padding: 0.75rem 1.5rem !important; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05) !important; text-transform: uppercase !important; font-size: 11px !important; letter-spacing: 0.1em !important; }
        .scheduling-calendar .fc-button:hover { background: #f8fafc !important; color: #0f172a !important; border-color: #e2e8f0 !important; transform: translateY(-2px); }
        .scheduling-calendar .fc-button-active { background: #1B4FD8 !important; border-color: #1B4FD8 !important; color: #fff !important; shadow: 0 10px 15px -3px rgba(37,99,235,0.4) !important; }
        .scheduling-calendar .fc-daygrid-day-number { font-weight: 900; font-size: 1rem; color: #cbd5e1; padding: 15px !important; }
        .scheduling-calendar .fc-day-today { background: #f8faff !important; }
        .scheduling-calendar .fc-day-today .fc-daygrid-day-number { color: #1B4FD8 !important; }
        .scheduling-calendar .fc-col-header-cell { padding: 24px 0 !important; background: #fff; border: none !important; }
        .scheduling-calendar .fc-col-header-cell-cushion { font-size: 10px; font-weight: 900; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.2em; }
        .scheduling-calendar .fc-theme-standard td, .scheduling-calendar .fc-theme-standard th { border-color: #f1f5f9 !important; }
        .scheduling-calendar .fc-scrollgrid { border: none !important; border-radius: 4rem !important; }
        .scheduling-calendar .fc-daygrid-event { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
      `|}</style>
    </div>
  );
}
