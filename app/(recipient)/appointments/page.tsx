"use client";
import { useState } from "react";
import { 
  CalendarDays, 
  Clock, 
  MapPin, 
  User, 
  ChevronRight, 
  Stethoscope, 
  ClipboardList, 
  Activity,
  History,
  FileText,
  AlertCircle
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useRecipientData } from "@/hooks/useRecipientData";
import { format, isBefore } from "date-fns";
import { cn } from "@/lib/utils";
import Link from "next/link";

const STATUS_THEMES: Record<string, { bg: string; text: string; dot: string }> = {
  PENDING: { bg: "bg-amber-50", text: "text-amber-600", dot: "bg-amber-500" },
  CONFIRMED: { bg: "bg-emerald-50", text: "text-emerald-600", dot: "bg-emerald-500" },
  COMPLETED: { bg: "bg-slate-50", text: "text-slate-500", dot: "bg-slate-400" },
};

export default function RecipientAppointmentsPage() {
  const { data, loading, notLinked } = useRecipientData();
  const [activeTab, setActiveTab] = useState("ALL");

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-10 p-4">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map(i => <Skeleton key={i} className="h-64 rounded-3xl" />)}
        </div>
      </div>
    );
  }

  if (notLinked) return null; // Handled by standard layout check

  const { allAppointments } = data!;

  const filteredAppointments = allAppointments.filter(apt => {
    const isPast = isBefore(new Date(apt.scheduledAt), new Date()) || apt.status === "COMPLETED";
    if (activeTab === "UPCOMING") return !isPast;
    if (activeTab === "PAST") return isPast;
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in duration-700 p-4 pb-24">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="bg-blue-50 p-3 rounded-2xl shadow-sm ring-1 ring-blue-100">
            <CalendarDays className="w-6 h-6 text-[#1B4FD8]" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Visit History</h1>
            <p className="text-sm text-slate-500 font-medium">All sessions scheduled with your professional care team</p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="ALL" className="w-full" onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3 p-1.5 bg-slate-100 rounded-2xl h-14 mb-10">
          <TabsTrigger value="ALL" className="rounded-xl font-bold text-sm data-[state=active]:bg-white data-[state=active]:text-[#1B4FD8] data-[state=active]:shadow-lg h-11">All Sessions</TabsTrigger>
          <TabsTrigger value="UPCOMING" className="rounded-xl font-bold text-sm data-[state=active]:bg-white data-[state=active]:text-[#1B4FD8] data-[state=active]:shadow-lg h-11">Upcoming</TabsTrigger>
          <TabsTrigger value="PAST" className="rounded-xl font-bold text-sm data-[state=active]:bg-white data-[state=active]:text-[#1B4FD8] data-[state=active]:shadow-lg h-11">Historical</TabsTrigger>
        </TabsList>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in slide-in-from-top-4 duration-500">
          {filteredAppointments.length === 0 ? (
             <div className="col-span-full py-24 text-center bg-white rounded-[3rem] border border-dashed border-slate-100 opacity-60">
                <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <p className="text-sm font-bold text-slate-400 italic">No appointments found for this filter.</p>
             </div>
          ) : (
            filteredAppointments.map(apt => (
              <Card key={apt.id} className="p-8 rounded-[2.5rem] border-slate-100 bg-white hover:border-blue-100 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/5 group flex flex-col justify-between">
                <div className="space-y-6">
                  <div className="flex justify-between items-start">
                    <Avatar className="w-14 h-14 border-4 border-slate-50 ring-1 ring-slate-100 shadow-sm">
                      <AvatarImage src={apt.caregiver.image} />
                      <AvatarFallback className="bg-emerald-50 text-emerald-600 font-black">{apt.caregiver.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <Badge className={cn("px-4 py-1.5 rounded-full font-bold uppercase tracking-widest text-[9px] border-none flex items-center gap-2", 
                      STATUS_THEMES[apt.status].bg, STATUS_THEMES[apt.status].text)}>
                      <div className={cn("w-1.5 h-1.5 rounded-full", STATUS_THEMES[apt.status].dot)} />
                      {apt.status}
                    </Badge>
                  </div>

                  <div>
                     <h4 className="text-lg font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors">{apt.caregiver.name}</h4>
                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1 mt-1 flex items-center gap-2">
                        Professional Coordination
                     </p>
                  </div>

                  <div className="space-y-3 p-5 bg-slate-50/50 rounded-3xl border border-slate-100">
                    <div className="flex items-center gap-4">
                      <div className="bg-white p-2.5 rounded-xl shadow-sm"><Clock className="w-4 h-4 text-blue-500" /></div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Scheduled Date</p>
                        <p className="text-sm font-bold text-slate-800">{format(new Date(apt.scheduledAt), "MMM d, h:mm a")}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="bg-white p-2.5 rounded-xl shadow-sm"><Activity className="w-4 h-4 text-emerald-500" /></div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Session Duration</p>
                        <p className="text-sm font-bold text-slate-800">{apt.durationMins} Minutes</p>
                      </div>
                    </div>
                  </div>
                </div>

                {apt.careNote && (
                  <div className="mt-8 pt-6 border-t border-slate-100">
                     <Link href="/care-notes" className="contents">
                        <Button variant="ghost" className="w-full rounded-2xl h-12 font-bold text-emerald-600 hover:bg-emerald-50/50 gap-2 border border-emerald-50">
                          <FileText className="w-4 h-4" /> View Care Note
                        </Button>
                     </Link>
                  </div>
                )}
                {apt.status !== "COMPLETED" && (
                   <div className="mt-8 pt-6 border-t border-slate-100">
                      <Button variant="ghost" disabled className="w-full rounded-2xl h-12 font-bold text-slate-400 border border-slate-100 opacity-40">
                         No Notes Available
                      </Button>
                   </div>
                )}
              </Card>
            ))
          )}
        </div>
      </Tabs>
    </div>
  );
}
