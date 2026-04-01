"use client";
import { useState } from "react";
import { 
  History, 
  Clock, 
  UserCheck, 
  MapPin, 
  ChevronRight, 
  ChevronLeft, 
  CalendarDays, 
  Activity, 
  Stethoscope, 
  FileText,
  BadgeInfo,
  CalendarCheck,
  AlertCircle
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useRecipientData } from "@/hooks/useRecipientData";
import { format, differenceInMinutes, parseISO } from "date-fns";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function RecipientHistoryPage() {
  const { data, loading, notLinked } = useRecipientData();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-10 p-4">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1,2,3].map(i => <Skeleton key={i} className="h-40 rounded-3xl" />)}
        </div>
        <Skeleton className="h-[600px] w-full rounded-3xl" />
      </div>
    );
  }

  if (notLinked) return null;

  const { allAppointments, totalVisits } = data!;

  // Calculations
  const completedApts = allAppointments.filter(apt => apt.status === "COMPLETED");
  
  const totalMinutes = completedApts.reduce((acc, apt) => {
    if (apt.clockInTime && apt.clockOutTime) {
      return acc + differenceInMinutes(new Date(apt.clockOutTime), new Date(apt.clockInTime));
    }
    return acc + (apt.durationMins || 0);
  }, 0);
  
  const totalHours = (totalMinutes / 60).toFixed(1);
  
  const uniqueCaregivers = new Set(allAppointments.map(apt => apt.caregiver.id)).size;

  // Pagination
  const totalPages = Math.ceil(allAppointments.length / itemsPerPage);
  const pagedAppointments = allAppointments.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-700 p-4 pb-24">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="bg-slate-900 p-3 rounded-2xl shadow-sm ring-1 ring-white/10">
            <History className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Full History</h1>
            <p className="text-sm text-slate-500 font-medium">Complete record of your care coordination and professional visits</p>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-8 rounded-[2.5rem] border-slate-100 bg-white shadow-xl shadow-slate-200/20 flex items-center gap-6 group hover:shadow-2xl transition-all duration-300">
          <div className="bg-blue-50 p-5 rounded-3xl border border-blue-100 shadow-sm"><CalendarCheck className="w-8 h-8 text-[#1B4FD8]" /></div>
          <div>
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total visits</p>
             <h3 className="text-3xl font-black text-slate-900">{totalVisits}</h3>
          </div>
        </Card>
        <Card className="p-8 rounded-[2.5rem] border-slate-100 bg-white shadow-xl shadow-slate-200/20 flex items-center gap-6 group hover:shadow-2xl transition-all duration-300">
          <div className="bg-emerald-50 p-5 rounded-3xl border border-emerald-100 shadow-sm"><Activity className="w-8 h-8 text-emerald-500" /></div>
          <div>
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Care Hours</p>
             <h3 className="text-3xl font-black text-slate-900">{totalHours} <span className="text-sm font-bold text-slate-300 uppercase pl-1">Hrs</span></h3>
          </div>
        </Card>
        <Card className="p-8 rounded-[2.5rem] border-slate-100 bg-white shadow-xl shadow-slate-200/20 flex items-center gap-6 group hover:shadow-2xl transition-all duration-300">
          <div className="bg-purple-50 p-5 rounded-3xl border border-purple-100 shadow-sm"><UserCheck className="w-8 h-8 text-purple-500" /></div>
          <div>
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Unique Caregivers</p>
             <h3 className="text-3xl font-black text-slate-900">{uniqueCaregivers}</h3>
          </div>
        </Card>
      </div>

      {/* History Table */}
      <Card className="rounded-[3rem] border-slate-100 bg-white shadow-2xl shadow-slate-200/40 p-10 overflow-hidden">
        <h3 className="text-xl font-black text-slate-900 mb-8 px-2 flex items-center gap-3 underline decoration-slate-100 underline-offset-8">
           <Activity className="w-6 h-6 text-blue-600" />
           Historical Session Registry
        </h3>
        <div className="rounded-2xl border border-slate-50 overflow-hidden">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow className="border-slate-100 hover:bg-transparent">
                <TableHead className="text-[11px] font-black text-slate-400 p-6 uppercase tracking-widest">Visit Date</TableHead>
                <TableHead className="text-[11px] font-black text-slate-400 p-6 uppercase tracking-widest">Coordinated By</TableHead>
                <TableHead className="text-[11px] font-black text-slate-400 p-6 uppercase tracking-widest">Session Logic</TableHead>
                <TableHead className="text-[11px] font-black text-slate-400 p-6 uppercase tracking-widest">Duration</TableHead>
                <TableHead className="text-[11px] font-black text-slate-400 p-6 uppercase tracking-widest text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allAppointments.length === 0 ? (
                <TableRow>
                   <TableCell colSpan={5} className="py-32 text-center">
                      <AlertCircle className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                      <p className="text-sm font-bold text-slate-300 italic">No historical visits logged for this profile.</p>
                   </TableCell>
                </TableRow>
              ) : (
                pagedAppointments.map((apt) => (
                  <TableRow key={apt.id} className="border-slate-50 hover:bg-slate-50/20 transition-colors">
                    <TableCell className="p-6">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-slate-900">{format(new Date(apt.scheduledAt), "MMMM d, yyyy")}</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 mt-1">
                          <Clock className="w-3 h-3 text-blue-400" /> {format(new Date(apt.scheduledAt), "h:mm a")}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="p-6">
                      <div className="flex items-center gap-3">
                         <Avatar className="w-8 h-8 rounded-full border-2 border-white shadow-sm ring-1 ring-slate-100">
                           <AvatarImage src={apt.caregiver.image} />
                           <AvatarFallback className="bg-emerald-50 text-emerald-600 font-bold text-[10px]">{apt.caregiver.name.charAt(0)}</AvatarFallback>
                         </Avatar>
                         <span className="text-sm font-bold text-slate-700">{apt.caregiver.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="p-6">
                      <Badge variant="ghost" className="text-[9px] font-bold py-0 h-4 px-2 uppercase tracking-tighter bg-blue-50 text-blue-600 rounded-md">PROFESSIONAL</Badge>
                    </TableCell>
                    <TableCell className="p-6">
                      <span className="text-xs font-black text-slate-600 tracking-tight tabular-nums">{apt.durationMins} MINS</span>
                    </TableCell>
                    <TableCell className="p-6 text-right">
                      {apt.careNote ? (
                        <Link href="/care-notes" className="contents">
                           <Button variant="ghost" size="sm" className="rounded-xl h-9 px-4 font-bold text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700 gap-2 border border-emerald-50">
                              <FileText className="w-3.5 h-3.5" /> Note
                           </Button>
                        </Link>
                      ) : (
                        <Badge variant="ghost" className="text-[8px] font-bold py-0 opacity-40 uppercase tracking-tighter">PENDING</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-10 px-4">
             <div className="text-[10px] font-bold text-slate-300 uppercase tracking-widest pl-1">
                Showing {Math.min(allAppointments.length, (currentPage - 1) * itemsPerPage + 1)}-{Math.min(allAppointments.length, currentPage * itemsPerPage)} of {allAppointments.length} sessions
             </div>
             <div className="flex items-center gap-3">
                <Button 
                  variant="ghost" 
                  disabled={currentPage === 1} 
                  onClick={() => setCurrentPage(prev => prev - 1)}
                  className="rounded-xl h-12 w-12 p-0 border border-slate-100 text-slate-400 hover:bg-slate-50"
                >
                  <ChevronLeft className="w-5 h-5" />
                </Button>
                <div className="bg-slate-50 px-5 h-12 flex items-center justify-center rounded-2xl font-black text-sm text-slate-700 border border-slate-100 shadow-sm">
                   {currentPage} / {totalPages}
                </div>
                <Button 
                  variant="ghost" 
                  disabled={currentPage === totalPages} 
                  onClick={() => setCurrentPage(prev => prev + 1)}
                  className="rounded-xl h-12 w-12 p-0 border border-slate-100 text-slate-400 hover:bg-slate-50"
                >
                  <ChevronRight className="w-5 h-5" />
                </Button>
             </div>
          </div>
        )}
      </Card>
      
      <div className="bg-[#1B4FD8]/5 p-8 rounded-[2.5rem] border border-[#1B4FD8]/10 flex gap-6 items-start">
         <BadgeInfo className="w-8 h-8 text-[#1B4FD8] shrink-0" />
         <div>
            <h4 className="text-lg font-black text-[#1B4FD8] mb-1 leading-none">Confidential Registry Access</h4>
            <p className="text-xs text-[#1B4FD8]/60 font-medium leading-relaxed italic max-w-2xl">
               Your care registry is a secure historical log of all professional coordination. Each entry represents a unique visit with verified clock-in/out telemetry. For data corrections or concerns about specific entries, please contact your guardian or care manager directly.
            </p>
         </div>
      </div>
    </div>
  );
}
