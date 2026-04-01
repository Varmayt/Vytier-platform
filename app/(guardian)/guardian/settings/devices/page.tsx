"use client";
import { useSessionList, useClerk } from "@clerk/nextjs";
import { 
  Smartphone, 
  Monitor, 
  LogOut, 
  ChevronLeft, 
  MapPin, 
  Clock, 
  ShieldCheck,
  ShieldAlert,
  History,
  Lock,
  ArrowRight
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function DevicesSettingsPage() {
  const router = useRouter();
  const { sessions, isLoaded } = useSessionList();
  const { session: currentSession } = useClerk();

  const handleRevoke = async (sessionId: string) => {
    try {
      const sessionToRevoke = sessions?.find(s => s.id === sessionId);
      await sessionToRevoke?.revoke();
      toast.success("Workstation session revoked successfully");
    } catch (error) {
      toast.error("Failed to revoke coordinate channel");
    }
  };

  if (!isLoaded) {
    return (
      <div className="max-w-4xl mx-auto space-y-12 p-4">
        <Skeleton className="h-10 w-48" />
        <div className="space-y-4">
           {[1,2].map(i => <Skeleton key={i} className="h-40 rounded-[3rem]" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-700 p-4 pb-24">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => router.push("/settings")} className="h-14 w-14 rounded-[2rem] p-0 border border-slate-100 hover:bg-slate-50 transition-all group scale-90">
          <ChevronLeft className="w-6 h-6 text-slate-400 group-hover:text-emerald-600 transition-colors" />
        </Button>
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight leading-none mb-1">Workstation Registry</h1>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 italic">Authorized Coordination Nodes</p>
        </div>
      </div>

      <div className="bg-emerald-500/5 p-8 rounded-[3rem] border border-emerald-500/10 flex flex-col md:flex-row items-center gap-8 text-center md:text-left relative overflow-hidden group">
         <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-emerald-100">
            <Lock className="w-10 h-10 text-emerald-500 group-hover:scale-110 transition-transform" />
         </div>
         <div className="flex-1">
            <h3 className="text-xl font-black text-emerald-900 mb-1 leading-none">Global Session Integrity</h3>
            <p className="text-emerald-900/60 text-xs font-bold leading-relaxed italic">
               Review and manage all workstations currently participating in care coordination. Revoking a session will immediately terminate the coordinate channel for that node.
            </p>
         </div>
         <Badge className="bg-emerald-100/50 text-emerald-600 border-none font-bold text-[9px] px-4 py-1.5 rounded-full uppercase tracking-widest">ACTIVE MONITORING</Badge>
      </div>

      {/* Sessions Grid */}
      <div className="grid grid-cols-1 gap-8">
        {sessions?.map((session) => (
          <Card key={session.id} className={cn(
            "p-10 rounded-[4rem] border-slate-100 bg-white shadow-xl shadow-slate-200/20 flex flex-col sm:flex-row items-center justify-between gap-10 group hover:shadow-2xl transition-all duration-300 relative overflow-hidden border-2",
            session.id === currentSession?.id ? "border-emerald-100 ring-4 ring-emerald-50/50" : "border-slate-50"
          )}>
            <div className="absolute top-0 right-0 p-12 opacity-[0.03] scale-[2] pointer-events-none group-hover:rotate-12 transition-transform duration-700">
              {session.latestActivity.device.osName === "macOS" || session.latestActivity.device.osName === "Windows" ? <Monitor className="w-24 h-24" /> : <Smartphone className="w-24 h-24" />}
            </div>
            
            <div className="flex items-center gap-10 flex-1">
               <div className={cn("p-8 rounded-[2.5rem] shadow-sm ring-1 group-hover:scale-110 transition-transform", 
                  session.id === currentSession?.id ? "bg-emerald-50 ring-emerald-100" : "bg-slate-50 ring-slate-100")}>
                  {session.latestActivity.device.osName === "macOS" || session.latestActivity.device.osName === "Windows" ? <Monitor className={cn("w-10 h-10", session.id === currentSession?.id ? "text-emerald-500" : "text-slate-400")} /> : <Smartphone className={cn("w-10 h-10", session.id === currentSession?.id ? "text-emerald-500" : "text-slate-400")} />}
               </div>
               
               <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                     <h4 className="text-xl font-black text-slate-900 uppercase tracking-tight">{session.latestActivity.device.model || "Unknown Node"}</h4>
                     {session.id === currentSession?.id && (
                        <Badge className="bg-emerald-500 text-white border-none font-black text-[8px] px-3 py-1 rounded-md uppercase tracking-widest shadow-lg shadow-emerald-200">Current Workstation</Badge>
                     )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <span className="text-[11px] font-extrabold text-slate-400 hover:text-emerald-600 transition-colors flex items-center gap-2 uppercase tracking-widest">
                        <MapPin className="w-3.5 h-3.5 text-blue-500" /> {session.latestActivity.city || "Registry Hidden"}, {session.latestActivity.country || "Global Node"}
                     </span>
                     <span className="text-[11px] font-extrabold text-slate-400 hover:text-emerald-600 transition-colors flex items-center gap-2 uppercase tracking-widest">
                        <Clock className="w-3.5 h-3.5 text-amber-500" /> Last Active: {formatDistanceToNow(new Date(session.lastActiveAt), { addSuffix: true })}
                     </span>
                  </div>
                  
                  <div className="flex items-center gap-3 pt-2">
                     <Badge variant="outline" className="bg-slate-50 border-slate-100 text-slate-400 font-bold text-[9px] px-3 h-5 uppercase tracking-tighter">{session.latestActivity.device.browserName}</Badge>
                     <Badge variant="outline" className="bg-slate-50 border-slate-100 text-slate-400 font-bold text-[9px] px-3 h-5 uppercase tracking-tighter">{session.latestActivity.ipAddress}</Badge>
                  </div>
               </div>
            </div>

            {session.id !== currentSession?.id && (
              <Button 
                variant="ghost" 
                onClick={() => handleRevoke(session.id)} 
                className="rounded-3xl h-14 px-8 bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-600 font-black gap-3 group/btn transition-all self-center"
              >
                Terminate Signal <LogOut className="w-4 h-4 group-hover/btn:-translate-y-1 transition-transform" />
              </Button>
            )}
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-12">
          <Card className="p-8 rounded-[3.5rem] bg-slate-900 text-white relative overflow-hidden group border-none">
             <div className="relative z-10 space-y-6">
                <History className="w-10 h-10 text-emerald-400 opacity-80" />
                <div>
                   <h3 className="text-xl font-black mb-2 leading-none uppercase tracking-tight">Signal History</h3>
                   <p className="text-slate-400 text-xs font-medium leading-relaxed italic">Review full workstation coordination history in your security signal center. 90-day retention protocol active.</p>
                </div>
                <Button variant="ghost" className="p-0 text-emerald-400 font-black text-[10px] uppercase tracking-widest gap-2 hover:bg-transparent">
                   Launch History Analyst <ArrowRight className="w-3.5 h-3.5" />
                </Button>
             </div>
             <ShieldCheck className="absolute -bottom-10 -right-10 w-48 h-48 opacity-[0.05] pointer-events-none group-hover:scale-125 transition-transform duration-1000" />
          </Card>
          
          <Card className="p-8 rounded-[3.5rem] bg-emerald-600 text-white relative overflow-hidden group border-none">
             <div className="relative z-10 space-y-6">
                <ShieldAlert className="w-10 h-10 text-white opacity-80" />
                <div>
                   <h3 className="text-xl font-black mb-2 leading-none uppercase tracking-tight">Security Audit</h3>
                   <p className="text-emerald-100 text-xs font-medium leading-relaxed italic">Immediate coordination workstation audit recommended if unauthorized station signals are detected.</p>
                </div>
                <Button variant="ghost" className="p-0 text-white font-black text-[10px] uppercase tracking-widest gap-2 hover:bg-transparent">
                   Analyze Security Integrity <ArrowRight className="w-3.5 h-3.5" />
                </Button>
             </div>
             <Monitor className="absolute -bottom-10 -right-10 w-48 h-48 opacity-[0.1] pointer-events-none group-hover:scale-125 transition-transform duration-1000" />
          </Card>
      </div>
    </div>
  );
}
