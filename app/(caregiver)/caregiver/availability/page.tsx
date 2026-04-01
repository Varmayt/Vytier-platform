"use client";
import { useEffect, useState } from "react";
import { 
  Clock, 
  Calendar, 
  Plus, 
  Trash2, 
  Save, 
  ShieldAlert, 
  ChevronRight, 
  Info,
  CalendarCheck,
  Ban,
  CalendarDays,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface Slot {
  id?: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isBlocked: boolean;
  blockReason?: string;
}

const DAYS = [
  { label: "Sun", value: 0 },
  { label: "Mon", value: 1 },
  { label: "Tue", value: 2 },
  { label: "Wed", value: 3 },
  { label: "Thu", value: 4 },
  { label: "Fri", value: 5 },
  { label: "Sat", value: 6 },
];

export default function AvailabilityPage() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // New Block State
  const [blockReason, setBlockReason] = useState("");
  const [blockDay, setBlockDay] = useState<number>(0);
  const [blockStart, setBlockStart] = useState("09:00");
  const [blockEnd, setBlockEnd] = useState("17:00");

  const fetchAvailability = async () => {
    try {
      const res = await fetch("/api/availability");
      if (res.ok) {
        const data = await res.json();
        setSlots(data);
      }
    } catch (e) {
      toast.error("Failed to load availability");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAvailability();
  }, []);

  const handleToggleDay = (day: number, checked: boolean) => {
    if (checked) {
      // Add a default slot if none exist for this day
      const existing = slots.some(s => s.dayOfWeek === day && !s.isBlocked);
      if (!existing) {
        setSlots([...slots, { dayOfWeek: day, startTime: "09:00", endTime: "17:00", isBlocked: false }]);
      }
    } else {
      // Remove all non-blocked slots for this day
      setSlots(slots.filter(s => s.dayOfWeek !== day || s.isBlocked));
    }
  };

  const updateSlot = (index: number, field: keyof Slot, value: any) => {
    const updated = [...slots];
    updated[index] = { ...updated[index], [field]: value };
    setSlots(updated);
  };

  const removeSlot = (index: number) => {
    setSlots(slots.filter((_, i) => i !== index));
  };

  const addSlot = (day: number) => {
    setSlots([...slots, { dayOfWeek: day, startTime: "09:00", endTime: "17:00", isBlocked: false }]);
  };

  const handleBlockTime = () => {
    if (!blockReason) {
      toast.error("Please provide a reason for blocking time");
      return;
    }
    setSlots([...slots, { 
      dayOfWeek: blockDay, 
      startTime: blockStart, 
      endTime: blockEnd, 
      isBlocked: true, 
      blockReason 
    }]);
    setBlockReason("");
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/availability", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slots }),
      });

      if (res.ok) {
        toast.success("Schedule updated successfully");
        fetchAvailability();
      } else {
        const err = await res.json();
        toast.error(err.error || "Failed to save");
      }
    } catch (e) {
      toast.error("An error occurred");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-8">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-7 gap-4">
          {[1,2,3,4,5,6,7].map(i => <Skeleton key={i} className="h-64 rounded-3xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="bg-emerald-50 p-3 rounded-2xl shadow-sm ring-1 ring-emerald-100">
            <CalendarCheck className="w-6 h-6 text-[#10B981]" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">My Availability</h1>
            <p className="text-slate-500 font-medium tracking-tight">Manage your professional schedule and work-life balance</p>
          </div>
        </div>
        <Button 
          onClick={handleSave} 
          disabled={isSaving}
          className="bg-[#10B981] hover:bg-[#10B981]/90 rounded-2xl h-12 px-8 font-bold shadow-xl shadow-emerald-500/20 gap-2 transition-all active:scale-[0.98]"
        >
          {isSaving ? <><Clock className="w-5 h-5 animate-spin" /> Saving</> : <><Save className="w-5 h-5" /> Save Changes</>}
        </Button>
      </div>

      <div className="space-y-6">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 pl-1">
          <CalendarDays className="w-5 h-5 text-emerald-500" />
          Weekly Routine Schedule
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-4">
          {DAYS.map((day) => {
            const daySlots = slots.filter(s => s.dayOfWeek === day.value && !s.isBlocked);
            const isAvailable = daySlots.length > 0;

            return (
              <Card key={day.value} className={cn("rounded-3xl border-slate-100 transition-all duration-300 p-5", isAvailable ? "bg-white shadow-xl shadow-emerald-500/5 ring-1 ring-emerald-50" : "bg-slate-50/50 opacity-60")}>
                <div className="flex items-center justify-between mb-6">
                  <span className="text-sm font-black text-slate-900 uppercase tracking-widest">{day.label}</span>
                  <Switch 
                    checked={isAvailable} 
                    onCheckedChange={(checked) => handleToggleDay(day.value, checked)}
                    className="data-[state=checked]:bg-emerald-500"
                  />
                </div>

                <div className="space-y-3">
                  {daySlots.map((slot, index) => {
                    const actualIndex = slots.findIndex(s => s === slot);
                    return (
                      <div key={index} className="space-y-2 group">
                        <div className="relative">
                          <Input 
                            type="time" 
                            value={slot.startTime} 
                            onChange={(e) => updateSlot(actualIndex, "startTime", e.target.value)}
                            className="h-9 px-2 rounded-xl text-xs font-bold border-slate-100 focus:ring-emerald-100 bg-white"
                          />
                          <p className="text-[9px] font-bold text-slate-300 absolute -top-2 left-2 bg-white px-1">START</p>
                        </div>
                        <div className="relative">
                          <Input 
                            type="time" 
                            value={slot.endTime} 
                            onChange={(e) => updateSlot(actualIndex, "endTime", e.target.value)}
                            className="h-9 px-2 rounded-xl text-xs font-bold border-slate-100 focus:ring-emerald-100 bg-white"
                          />
                          <p className="text-[9px] font-bold text-slate-300 absolute -top-2 left-2 bg-white px-1">END</p>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => removeSlot(actualIndex)}
                          className="w-full h-7 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50"
                        >
                          <X className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    );
                  })}
                  {isAvailable && (
                    <Button 
                      variant="ghost" 
                      onClick={() => addSlot(day.value)}
                      className="w-full h-10 rounded-xl border border-dashed border-emerald-100 text-[10px] font-bold text-emerald-500 hover:bg-emerald-50/50 gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Range
                    </Button>
                  )}
                  {!isAvailable && (
                    <div className="py-12 flex flex-col items-center justify-center text-center opacity-30">
                      <Clock className="w-8 h-8 text-slate-400 mb-2" />
                      <p className="text-[9px] font-bold uppercase tracking-widest text-slate-500 leading-tight">Out of Office</p>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 pl-1">
          <Ban className="w-5 h-5 text-red-500" />
          Blocked Time & Vacations
        </h2>
        <Card className="p-8 rounded-[2.5rem] border-slate-100 bg-white shadow-xl shadow-slate-200/20">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-end">
            <div className="space-y-3">
              <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Effective Day</Label>
              <Select defaultValue="0" onValueChange={(val) => setBlockDay(parseInt(val))}>
                <SelectTrigger className="h-12 rounded-2xl bg-slate-50 border-slate-200">
                  <SelectValue placeholder="Day" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl shadow-xl">
                  {DAYS.map(day => <SelectItem key={day.value} value={day.value.toString()} className="rounded-xl">{day.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-3">
              <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">From Time</Label>
              <Input type="time" value={blockStart} onChange={e => setBlockStart(e.target.value)} className="h-12 rounded-2xl bg-slate-50 border-slate-200" />
            </div>
            <div className="space-y-3">
              <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">To Time</Label>
              <Input type="time" value={blockEnd} onChange={e => setBlockEnd(e.target.value)} className="h-12 rounded-2xl bg-slate-50 border-slate-200" />
            </div>
            <div className="space-y-3">
              <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Reason for Blocking</Label>
              <div className="flex gap-3">
                <Input placeholder="Personal time, Break, etc." value={blockReason} onChange={e => setBlockReason(e.target.value)} className="h-12 rounded-2xl bg-slate-50 border-slate-200" />
                <Button onClick={handleBlockTime} className="h-12 px-6 rounded-2xl bg-red-500 hover:bg-red-600 font-bold shadow-lg shadow-red-200 shrink-0">
                  Block Time
                </Button>
              </div>
            </div>
          </div>

          <div className="mt-10 space-y-4">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Active Blocks</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {slots.filter(s => s.isBlocked).map((slot, index) => {
                const actualIndex = slots.findIndex(s => s === slot);
                return (
                  <div key={index} className="flex items-center justify-between p-4 bg-red-50/50 rounded-2xl border border-red-100 group">
                    <div>
                      <p className="text-xs font-black text-red-600 mb-0.5">{DAYS.find(d => d.value === slot.dayOfWeek)?.label} ({slot.startTime} - {slot.endTime})</p>
                      <p className="text-[10px] font-bold text-red-400 uppercase tracking-widest">{slot.blockReason}</p>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => removeSlot(actualIndex)}
                      className="h-8 w-8 text-red-200 hover:text-red-500 hover:bg-red-100 rounded-xl"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                );
              })}
              {slots.filter(s => s.isBlocked).length === 0 && (
                <div className="col-span-full py-8 text-center text-slate-400 font-bold text-[10px] uppercase tracking-widest border border-dashed border-slate-200 rounded-3xl opacity-40">
                  No time periods currently blocked
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>

      <div className="bg-emerald-500/10 p-6 rounded-3xl border border-emerald-500/20 flex gap-4 items-start">
        <Info className="w-6 h-6 text-emerald-500 shrink-0" />
        <div>
          <h4 className="text-sm font-bold text-[#10B981] mb-1">Scheduling Information</h4>
          <p className="text-xs text-emerald-700/70 leading-relaxed font-medium">
            Your availability schedule helps guardians find you when booking new care sessions. "Weekly Routine" defines your regular working hours, while "Blocked Time" allows you to mark specific periods off for personal commitments or breaks.
          </p>
        </div>
      </div>
    </div>
  );
}

// Fixed import for Select
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
