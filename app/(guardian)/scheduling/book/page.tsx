"use client";
import { useEffect, useState } from "react";
import { 
  ChevronLeft, 
  ChevronRight, 
  CalendarCheck, 
  User, 
  Heart, 
  Clock, 
  MapPin, 
  ShieldCheck, 
  ClipboardList, 
  CheckCircle2, 
  Info,
  BadgeInfo,
  CalendarDays,
  Target
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useRecipients } from "@/hooks/useRecipients";
import { useAppointments } from "@/hooks/useAppointments";
import { cn } from "@/lib/utils";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";

const STEPS = [
  "Recipient",
  "Caregiver",
  "Date & Time",
  "Duration",
  "Care Plan",
  "Confirm"
];

const DURATIONS = [
  { label: "30 mins", value: 30 },
  { label: "1 hour", value: 60 },
  { label: "1.5 hours", value: 90 },
  { label: "2 hours", value: 120 },
  { label: "3 hours", value: 180 },
  { label: "4 hours", value: 240 },
  { label: "6 hours", value: 360 },
  { label: "8 hours", value: 480 },
];

import { format, addMinutes } from "date-fns";

export default function BookAppointmentPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const { recipients, refresh, loading: recLoading } = useRecipients();
  const { createAppointment } = useAppointments();

  // Booking Data
  const [selectedRecipient, setSelectedRecipient] = useState<any>(null);
  const [selectedCaregiver, setSelectedCaregiver] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedDuration, setSelectedDuration] = useState(60);
  const [selectedCarePlan, setSelectedCarePlan] = useState<any>(null);
  const [notes, setNotes] = useState("");

  // Care Team & Availability
  const [caregivers, setCaregivers] = useState<any[]>([]);
  const [availability, setAvailability] = useState<any[]>([]);
  const [existingAppointments, setExistingAppointments] = useState<any[]>([]);

  useEffect(() => {
    refresh();
  }, []);

  const handleNext = () => {
    if (currentStep === 1 && !selectedRecipient) return toast.error("Please select a recipient");
    if (currentStep === 2 && !selectedCaregiver) return toast.error("Please select a caregiver");
    if (currentStep === 3 && !selectedDate) return toast.error("Please pick a date and time");
    setCurrentStep(prev => prev + 1);
  };

  const handlePrev = () => setCurrentStep(prev => prev - 1);

  const fetchCaregivers = async (recipientId: string) => {
    try {
      const res = await fetch(`/api/recipients/${recipientId}`);
      if (res.ok) {
        const data = await res.json();
        setCaregivers(data.careTeams?.map((ct: any) => ct.caregiver) || []);
      }
    } catch (e) {}
  };

  const fetchCaregiverAvailability = async (caregiverId: string) => {
    try {
      const [resAv, resAp] = await Promise.all([
        fetch(`/api/availability?caregiverId=${caregiverId}`),
        fetch(`/api/appointments?caregiverId=${caregiverId}&status=CONFIRMED&from=${new Date().toISOString()}`)
      ]);
      if (resAv.ok) setAvailability(await resAv.json());
      if (resAp.ok) setExistingAppointments(await resAp.json());
    } catch (e) {}
  };

  const handleConfirmBooking = async () => {
    if (!selectedRecipient || !selectedCaregiver || !selectedDate) return;

    const res = await createAppointment({
      recipientId: selectedRecipient.id,
      caregiverId: selectedCaregiver.id,
      carePlanId: selectedCarePlan?.id,
      scheduledAt: selectedDate.toISOString(),
      durationMins: selectedDuration,
      notes,
    });

    if (res.success) {
      router.push("/scheduling");
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1: // Select Recipient
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-in slide-in-from-right duration-500">
            {recipients.map(rec => (
              <Card 
                key={rec.id} 
                onClick={() => { setSelectedRecipient(rec); fetchCaregivers(rec.id); }}
                className={cn("p-6 rounded-[2.5rem] cursor-pointer transition-all duration-300 relative border-2", 
                  selectedRecipient?.id === rec.id ? "bg-blue-50/50 border-[#1B4FD8] shadow-2xl shadow-blue-500/10 scale-105" : "bg-white border-transparent hover:shadow-xl hover:border-blue-100")}
              >
                <div className="flex flex-col items-center text-center">
                  <Avatar className="w-20 h-20 mb-4 border-4 border-white shadow-lg">
                    <AvatarFallback className="bg-blue-50 text-[#1B4FD8] font-black text-xl">{rec.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <h4 className="text-xl font-extrabold text-slate-800">{rec.name}</h4>
                  <Badge variant="outline" className="mt-2 text-[10px] font-bold py-0 h-4 border-blue-100 text-[#1B4FD8]">RECIPIENT</Badge>
                </div>
                {selectedRecipient?.id === rec.id && <div className="absolute top-4 right-4 bg-[#1B4FD8] rounded-full p-1 shadow-lg animate-in zoom-in"><CheckCircle2 className="w-5 h-5 text-white" /></div>}
              </Card>
            ))}
          </div>
        );

      case 2: // Select Caregiver
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-in slide-in-from-right duration-500">
            {caregivers.length === 0 ? (
              <div className="col-span-full py-20 text-center bg-white rounded-3xl border-2 border-dashed border-slate-100 flex flex-col items-center justify-center gap-4">
                <Heart className="w-12 h-12 text-slate-300" />
                <p className="text-slate-500 font-bold max-w-xs">No caregivers in this team yet. Go to <Link href={`/recipients/${selectedRecipient.id}/care-team`} className="text-primary underline">Care Team</Link> to add one.</p>
              </div>
            ) : (
              caregivers.map(cg => (
                <Card 
                  key={cg.id} 
                  onClick={() => { setSelectedCaregiver(cg); fetchCaregiverAvailability(cg.id); }}
                  className={cn("p-6 rounded-[2.5rem] cursor-pointer transition-all duration-300 relative border-2", 
                    selectedCaregiver?.id === cg.id ? "bg-emerald-50/50 border-[#10B981] shadow-2xl shadow-emerald-500/10 scale-105" : "bg-white border-transparent hover:shadow-xl hover:border-emerald-100")}
                >
                  <div className="flex flex-col items-center text-center">
                    <Avatar className="w-20 h-20 mb-4 border-4 border-white shadow-lg">
                      <AvatarImage src={cg.image} />
                      <AvatarFallback className="bg-emerald-50 text-[#10B981] font-black text-xl">{cg.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <h4 className="text-xl font-extrabold text-slate-800">{cg.name}</h4>
                    <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">${cg.caregiverProfile?.ratePerHour}/hr • {cg.caregiverProfile?.yearsExperience}Y+ EXP</p>
                  </div>
                  {selectedCaregiver?.id === cg.id && <div className="absolute top-4 right-4 bg-[#10B981] rounded-full p-1 shadow-lg animate-in zoom-in"><CheckCircle2 className="w-5 h-5 text-white" /></div>}
                </Card>
              ))
            )}
          </div>
        );

      case 3: // Pick Date & Time
        return (
          <div className="animate-in slide-in-from-right duration-500 max-w-4xl mx-auto">
            <Card className="p-8 rounded-[2.5rem] border-slate-100 shadow-xl bg-white overflow-hidden booking-sub-calendar">
              <div className="flex items-center gap-3 mb-8 bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100">
                <Info className="w-5 h-5 text-emerald-500" />
                <p className="text-xs font-bold text-[#10B981]">Click on any time slot to select the start time. Availability is shown in <span className="underline">Green</span>.</p>
              </div>
              <FullCalendar
                plugins={[timeGridPlugin, interactionPlugin]}
                initialView="timeGridWeek"
                headerToolbar={{ left: "prev,next", center: "title", right: "" }}
                slotMinTime="06:00:00"
                slotMaxTime="22:00:00"
                height="auto"
                selectable={true}
                selectMirror={true}
                allDaySlot={false}
                select={(info) => setSelectedDate(info.start)}
                events={[
                  ...availability.map(slot => ({
                    id: "avail-" + slot.dayOfWeek,
                    daysOfWeek: [slot.dayOfWeek],
                    startTime: slot.startTime,
                    endTime: slot.endTime,
                    display: "background",
                    backgroundColor: "#10B98133",
                    rendering: "background"
                  })),
                  ...existingAppointments.map(apt => ({
                    title: "BOOKED",
                    start: apt.scheduledAt,
                    end: addMinutes(new Date(apt.scheduledAt), apt.durationMins).toISOString(),
                    backgroundColor: "#EF444433",
                    borderColor: "#EF4444",
                    textColor: "#EF4444",
                    classNames: "px-2 rounded-lg font-black text-[9px] pointer-events-none"
                  })),
                  ...(selectedDate ? [{
                    title: "SELECTED",
                    start: selectedDate.toISOString(),
                    end: addMinutes(selectedDate, selectedDuration).toISOString(),
                    backgroundColor: "#1B4FD8",
                    borderColor: "#1B4FD8",
                    classNames: "selected-booking-event"
                  }] : [])
                ]}
              />
            </Card>
          </div>
        );

      case 4: // Selection Duration
        return (
          <div className="max-w-md mx-auto space-y-8 animate-in slide-in-from-right duration-500">
            <div className="space-y-4">
              <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Session Length</Label>
              <div className="grid grid-cols-2 gap-3">
                {DURATIONS.map(dur => (
                  <Button 
                    key={dur.value}
                    variant="outline"
                    onClick={() => setSelectedDuration(dur.value)}
                    className={cn("h-16 rounded-2xl font-bold transition-all border-none shadow-sm", 
                      selectedDuration === dur.value ? "bg-[#1B4FD8] text-white shadow-xl shadow-blue-500/20" : "bg-white text-slate-500 hover:bg-slate-50")}
                  >
                    {dur.label}
                  </Button>
                ))}
              </div>
            </div>
            <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100 flex gap-4">
              <Clock className="w-6 h-6 text-amber-500 shrink-0" />
              <p className="text-xs font-medium text-amber-900 leading-relaxed">Ensure the chosen duration fits within the caregiver's daily routine to avoid booking failures.</p>
            </div>
          </div>
        );

      case 5: // Link Care Plan
        return (
          <div className="max-w-2xl mx-auto space-y-8 animate-in slide-in-from-right duration-500">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Active Care Plans</h4>
            <div className="grid grid-cols-1 gap-4">
              {selectedRecipient?.carePlans?.length === 0 ? (
                <div className="p-10 text-center bg-slate-50/50 rounded-3xl border border-dashed border-slate-200 opacity-60">
                   <p className="text-sm font-bold text-slate-400">No active care plans available.</p>
                </div>
              ) : (
                selectedRecipient?.carePlans?.map((plan: any) => (
                  <Card 
                    key={plan.id}
                    onClick={() => setSelectedCarePlan(selectedCarePlan?.id === plan.id ? null : plan)}
                    className={cn("p-6 rounded-3xl cursor-pointer transition-all border-2", 
                      selectedCarePlan?.id === plan.id ? "bg-blue-50/50 border-[#1B4FD8]" : "bg-white border-transparent")}
                  >
                    <div className="flex items-center gap-4">
                      <div className="bg-blue-100 p-3 rounded-2xl"><ClipboardList className="w-5 h-5 text-[#1B4FD8]" /></div>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-slate-900">{plan.goal}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{plan._count?.tasks || 0} Coordination Tasks</p>
                      </div>
                    </div>
                  </Card>
                ))
              )}
              <Button 
                variant="ghost" 
                onClick={() => setSelectedCarePlan(null)}
                className="w-full h-14 rounded-3xl border border-dashed border-slate-200 text-slate-400 font-bold hover:bg-slate-50"
              >
                Skip - Book without care plan
              </Button>
            </div>
          </div>
        );

      case 6: // Confirm
        return (
          <div className="max-w-xl mx-auto animate-in zoom-in duration-700">
            <Card className="p-10 rounded-[3rem] border-none shadow-2xl bg-white space-y-8">
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-6 border-b border-slate-50">
                  <h4 className="text-2xl font-black text-slate-900 leading-none">Booking Summary</h4>
                  <Badge className="bg-[#10B981] px-4 py-1.5 rounded-full font-bold uppercase tracking-widest text-[9px] border-none">FINAL REVIEW</Badge>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between px-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Participants</span>
                    <div className="flex -space-x-3">
                      <Avatar className="w-9 h-9 border-2 border-white shadow-md ring-1 ring-emerald-50"><AvatarImage src={selectedCaregiver?.image} /></Avatar>
                      <Avatar className="w-9 h-9 border-2 border-white shadow-md ring-1 ring-blue-50"><AvatarFallback className="bg-blue-50 text-blue-500 font-bold">{selectedRecipient?.name.charAt(0)}</AvatarFallback></Avatar>
                    </div>
                  </div>
                  
                  <div className="p-6 bg-slate-50/50 rounded-[2rem] border border-slate-100 space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="bg-white p-2.5 rounded-xl shadow-sm"><CalendarDays className="w-5 h-5 text-[#1B4FD8]" /></div>
                      <div className="flex-1">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Scheduled Time</p>
                        <p className="text-sm font-bold text-slate-800">{format(selectedDate!, "EEEE, MMMM d")} • {format(selectedDate!, "h:mm a")}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="bg-white p-2.5 rounded-xl shadow-sm"><ShieldCheck className="w-5 h-5 text-[#10B981]" /></div>
                      <div className="flex-1">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Caregiver</p>
                        <p className="text-sm font-bold text-slate-800">{selectedCaregiver?.name}</p>
                      </div>
                    </div>
                    {selectedCarePlan && (
                      <div className="flex items-center gap-4">
                        <div className="bg-white p-2.5 rounded-xl shadow-sm"><Target className="w-5 h-5 text-amber-500" /></div>
                        <div className="flex-1">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Care Plan</p>
                          <p className="text-sm font-bold text-slate-800 truncate">{selectedCarePlan.goal}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Special Instructions</Label>
                    <Textarea 
                      value={notes} 
                      onChange={e => setNotes(e.target.value)}
                      placeholder="Enter any access codes, medical concerns, or requests..." 
                      className="min-h-[100px] rounded-2xl bg-white border-slate-100 focus:ring-blue-100 resize-none pb-4" 
                    />
                  </div>
                </div>
              </div>

              <Button 
                onClick={handleConfirmBooking}
                className="w-full bg-[#1B4FD8] hover:bg-[#1B4FD8]/90 rounded-2xl h-14 font-bold text-lg shadow-xl shadow-blue-500/20 gap-2 transition-all active:scale-[0.98]"
              >
                Confirm Booking <ChevronRight className="w-5 h-5" />
              </Button>
            </Card>
          </div>
        );

      default: return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-1000 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full shadow-sm bg-white border border-slate-100 group">
            <ChevronLeft className="w-5 h-5 text-slate-500 group-hover:text-primary" />
          </Button>
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Book Care Session</h1>
            <p className="text-sm font-medium text-slate-500">Step {currentStep} of {STEPS.length}: {STEPS[currentStep-1]}</p>
          </div>
        </div>
      </div>

      {/* Progress Stepper */}
      <div className="flex items-center gap-4 px-2">
        {STEPS.map((step, i) => (
          <div key={step} className="flex-1 flex flex-col gap-2">
            <div className={cn("h-1.5 rounded-full transition-all duration-500", 
              i + 1 < currentStep ? "bg-[#10B981]" : i + 1 === currentStep ? "bg-[#1B4FD8]" : "bg-slate-100")} />
            <span className={cn("text-[9px] font-black uppercase tracking-widest hidden sm:block", 
              i + 1 === currentStep ? "text-[#1B4FD8]" : "text-slate-300")}>{step}</span>
          </div>
        ))}
      </div>

      <div className="min-h-[500px]">
        {renderStepContent()}
      </div>

      <div className="flex justify-between pt-10 border-t border-slate-100">
        <Button 
          variant="ghost" 
          onClick={handlePrev} 
          disabled={currentStep === 1}
          className="rounded-xl h-12 px-6 font-bold text-slate-400 disabled:opacity-0 transition-opacity"
        >
          <ChevronLeft className="w-5 h-5 mr-1" /> Previous Step
        </Button>
        {currentStep < 6 && (
          <Button 
            onClick={handleNext} 
            className="bg-[#1B4FD8] hover:bg-[#1B4FD8]/90 rounded-2xl h-12 px-8 font-bold shadow-xl shadow-blue-500/20"
          >
            Next Step <ChevronRight className="w-5 h-5 ml-1" />
          </Button>
        )}
      </div>

      <style jsx global>{`
        .booking-sub-calendar .fc-toolbar-title { font-size: 1rem !important; font-weight: 800 !important; }
        .booking-sub-calendar .fc-button { padding: 0.25rem 0.75rem !important; border-radius: 0.5rem !important; }
        .fc-timegrid-slot { height: 40px !important; }
        .selected-booking-event { border-radius: 8px !important; border: 4px solid white !important; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1) !important; z-index: 10 !important; }
        .fc-theme-standard td, .fc-theme-standard th { border-color: #f1f5f9 !important; }
      `}</style>
    </div>
  );
}

// Extra link component needed for the empty state
import Link from "next/link";
