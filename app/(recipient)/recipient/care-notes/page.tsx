"use client";
import { useState } from "react";
import { 
  FileText, 
  Search, 
  User, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  Heart, 
  AlertCircle, 
  Stethoscope, 
  ChevronRight, 
  MoreVertical,
  Activity,
  Phone,
  MessageSquare,
  ArrowRight,
  ShieldCheck,
  Smartphone,
  ShieldPlus
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useRecipientData } from "@/hooks/useRecipientData";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function CareNotesPage() {
  const { data, loading, notLinked } = useRecipientData();
  const [searchTerm, setSearchTerm] = useState("");

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-1000 p-8 pt-4">
        <div className="bg-white p-10 rounded-[4rem] border border-slate-100 shadow-sm flex justify-between items-center">
           <div className="space-y-3">
              <Skeleton className="h-10 w-64 rounded-2xl" />
              <Skeleton className="h-4 w-48 rounded-lg" />
           </div>
        </div>
        <Skeleton className="h-16 w-full rounded-2xl" />
        <div className="grid grid-cols-1 gap-10">
          {[1,2].map(i => <Skeleton key={i} className="h-96 rounded-[4rem]" />)}
        </div>
      </div>
    );
  }

  if (notLinked) return null;

  const { allAppointments } = data!;
  const notes = allAppointments.filter(apt => !!apt.careNote).map(apt => ({
    ...apt.careNote,
    caregiver: apt.caregiver,
    appointment: { scheduledAt: apt.scheduledAt, durationMins: apt.durationMins }
  }));

  const filteredNotes = notes.filter(note => 
    note.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
    note.caregiver.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 p-8 pt-4 pb-32">
      {/* Header Section */}
      <div className="bg-white p-10 rounded-[4rem] border border-slate-100 shadow-xl shadow-slate-200/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-10 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-12 opacity-[0.015] pointer-events-none group-hover:scale-110 transition-transform"><Activity className="w-24 h-24" /></div>
        <div className="flex items-center gap-8">
          <div className="bg-emerald-50 p-6 rounded-[2.5rem] shadow-inner ring-1 ring-emerald-100/50 group-hover:scale-110 transition-transform duration-500">
            <FileText className="w-10 h-10 text-emerald-500" />
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter leading-none uppercase">Care Registry</h1>
            <p className="text-[12px] font-black text-slate-400 uppercase tracking-widest italic">Review clinical observations and professional visit summaries from your care team</p>
          </div>
        </div>

        <div className="relative w-full md:w-[400px]">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
          <Input 
            placeholder="Search observational data..." 
            className="h-16 pl-14 pr-8 rounded-[2rem] bg-slate-50 border-none font-black text-slate-900 placeholder:text-slate-300 focus-visible:ring-emerald-500 shadow-inner uppercase tracking-tighter italic"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-12">
        {filteredNotes.length === 0 ? (
          <Card className="flex flex-col items-center justify-center p-32 text-center bg-white rounded-[5rem] border border-slate-100 shadow-3xl shadow-slate-200/40 relative overflow-hidden group border-dashed">
            <div className="absolute top-0 right-0 p-40 opacity-[0.01] pointer-events-none group-hover:scale-[2] transition-transform duration-[3000ms]"><FileText className="w-64 h-64" /></div>
            <div className="bg-emerald-50 p-12 rounded-[4rem] mb-10 shadow-inner relative group-hover:scale-110 transition-transform">
               <div className="absolute inset-0 bg-emerald-400/10 rounded-[4rem] blur-3xl animate-pulse" />
               <ShieldPlus className="w-20 h-20 text-emerald-500 relative z-10" />
            </div>
            <h2 className="text-4xl font-black text-slate-900 mb-4 tracking-tighter uppercase leading-none">Registry Empty</h2>
            <p className="text-slate-400 font-bold text-sm max-w-sm mb-12 uppercase tracking-widest italic leading-relaxed">
               No care notes recorded yet. Clinical visit summaries will populate this registry after your professional coordination sessions.
            </p>
          </Card>
        ) : (
          filteredNotes.map((note: any) => (
            <Card key={note.id} className="p-12 rounded-[4rem] border-slate-100 bg-white hover:shadow-[0_40px_100px_-20px_rgba(16,185,129,0.1)] transition-all duration-500 relative overflow-hidden group shadow-2xl shadow-slate-200/10">
               <div className="absolute top-0 right-0 p-12 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity"><Stethoscope className="w-32 h-32" /></div>
               
               <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10 mb-12 pb-10 border-b border-slate-50">
                  <div className="flex items-center gap-8">
                    <Avatar className="w-24 h-24 border-8 border-white shadow-2xl shadow-slate-200 ring-4 ring-emerald-50 group-hover:scale-110 transition-transform duration-700">
                      <AvatarImage src={note.caregiver.image} />
                      <AvatarFallback className="bg-slate-50 text-slate-400 font-black text-3xl uppercase">{note.caregiver.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="space-y-3">
                       <h4 className="text-2xl font-black text-slate-900 tracking-tighter leading-none uppercase group-hover:text-emerald-600 transition-colors">{note.caregiver.name}</h4>
                       <div className="flex items-center gap-3">
                         <Badge className="bg-emerald-100 text-emerald-600 border-none font-black text-[10px] uppercase tracking-[0.2em] px-4 h-6 shadow-inner py-4">Professional Hub</Badge>
                         <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic opacity-70 flex items-center gap-2">
                           <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse shadow-xl" /> Registry Verified
                         </span>
                       </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-3">
                     <p className="text-sm font-black text-slate-900 tracking-tight leading-none uppercase bg-slate-50 px-6 h-10 flex items-center rounded-2xl border border-slate-100">{format(new Date(note.createdAt), "EEEE, MMMM d")}</p>
                     <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest leading-none italic opacity-60 flex items-center gap-2">
                       <Clock className="w-4 h-4 text-amber-500" /> Recorded @ {format(new Date(note.createdAt), "h:mm a")}
                     </p>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="space-y-10">
                     <div className="space-y-4">
                        <Label className="text-[11px] font-black text-emerald-600 uppercase tracking-widest px-1 ml-2 flex items-center gap-3">
                           <Activity className="w-4 h-4" /> Shift Summary Intelligence
                        </Label>
                        <div className="text-[15px] text-slate-600 leading-relaxed font-bold bg-slate-50/50 p-10 rounded-[3rem] border border-slate-100 shadow-inner italic">
                           "{note.summary}"
                        </div>
                     </div>

                     {note.observations && (
                       <div className="space-y-4">
                          <Label className="text-[11px] font-black text-rose-500 uppercase tracking-widest px-1 ml-2 flex items-center gap-3">
                             <AlertCircle className="w-4 h-4" /> Clinical Observations Registry
                          </Label>
                          <div className="text-sm text-rose-800 leading-relaxed font-black bg-rose-50 p-10 rounded-[3rem] border border-rose-100/50 shadow-sm flex gap-6 relative overflow-hidden group/obs">
                             <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover/obs:scale-110 transition-transform"><Smartphone className="w-16 h-16" /></div>
                             <MessageSquare className="w-7 h-7 text-rose-500 shrink-0 group-hover/obs:rotate-12 transition-transform" />
                             "{note.observations}"
                          </div>
                       </div>
                     )}
                  </div>

                  <div className="space-y-10">
                    <div className="space-y-4">
                       <Label className="text-[11px] font-black text-blue-500 uppercase tracking-widest px-1 ml-2 flex items-center gap-3">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Task Synchronization Audit
                       </Label>
                       <div className="space-y-4">
                          {note.tasksCompleted.length === 0 ? (
                            <div className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-10 py-8 bg-slate-50/50 rounded-[2.5rem] italic border border-dashed border-slate-200 shadow-inner">
                               No coordination tasks logged for this session node. Participant status remained stable.
                            </div>
                          ) : (
                            note.tasksCompleted.map((task: string, i: number) => (
                              <div key={i} className="flex items-center gap-6 bg-white p-6 rounded-[2.25rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group/item">
                                 <div className="w-10 h-10 bg-emerald-500 rounded-2xl flex items-center justify-center shrink-0 shadow-lg group-hover/item:rotate-12 transition-transform">
                                    <ShieldCheck className="w-6 h-6 text-white" />
                                 </div>
                                 <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{task}</p>
                              </div>
                            ))
                          )}
                       </div>
                    </div>

                    <div className="pt-10 border-t border-slate-50">
                       <div className="grid grid-cols-2 gap-6">
                          <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 text-center shadow-inner relative group/data">
                             <div className="absolute top-2 right-4 opacity-[0.05] group-hover/data:scale-110 transition-transform"><Clock className="w-8 h-8" /></div>
                             <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 leading-none">Session Hub Duration</p>
                             <p className="text-xl font-black text-slate-900 tabular-nums leading-none tracking-tighter uppercase">{note.appointment.durationMins} MINS</p>
                          </div>
                          <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 text-center shadow-inner relative group/data">
                             <div className="absolute top-2 right-4 opacity-[0.05] group-hover/data:scale-110 transition-transform"><ShieldCheck className="w-8 h-8" /></div>
                             <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 leading-none">Identity Category</p>
                             <p className="text-xl font-black text-slate-900 leading-none tracking-tighter uppercase">PROFESSIONAL</p>
                          </div>
                       </div>
                    </div>
                  </div>
               </div>
               
               <div className="mt-12 pt-10 border-t border-slate-50 flex justify-between items-center bg-slate-50/20 -mx-12 -mb-12 px-12 py-10 rounded-b-[4rem]">
                   <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-full bg-blue-600 grid place-items-center"><Activity className="w-4 h-4 text-white" /></div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">Registry ID: {note.id.toUpperCase().slice(-8)}</span>
                   </div>
                   <Button variant="ghost" className="h-14 rounded-2xl bg-white text-slate-900 font-black text-sm gap-4 shadow-sm border border-slate-100 hover:bg-slate-900 hover:text-white transition-all uppercase tracking-widest">
                      Audit Records <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
                   </Button>
               </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
