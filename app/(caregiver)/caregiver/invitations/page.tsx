"use client";
import { useEffect, useState } from "react";
import { 
  Mail, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  MapPin, 
  Calendar, 
  ChevronRight, 
  User, 
  Heart,
  ShieldAlert,
  Activity,
  ShieldCheck,
  Smartphone,
  ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { cn, formatDate } from "@/lib/utils";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";

interface Invitation {
  id: string;
  token: string;
  recipientEmail: string;
  type: "CAREGIVER_INVITE" | "RECIPIENT_INVITE";
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  createdAt: string;
  expiresAt: string;
  metadata: {
    recipientId: string;
    recipientName: string;
    guardianName: string;
  };
  sender: {
    name: string;
    image: string | null;
  };
}

export default function CaregiverInvitationsPage() {
  const { user } = useUser();
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchInvitations = async () => {
    try {
      const res = await fetch("/api/invitations");
      if (res.ok) {
        const data = await res.json();
        setInvitations(data);
      }
    } catch (e) {
      toast.error("Failed to load invitations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.primaryEmailAddress?.emailAddress) {
      fetchInvitations();
    }
  }, [user]);

  const handleAction = async (token: string, status: "ACCEPTED" | "REJECTED", id: string) => {
    setProcessingId(id);
    try {
      const res = await fetch("/api/invitations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, status }),
      });

      if (res.ok) {
        toast.success(`Invitation ${status.toLowerCase()}`);
        fetchInvitations();
      } else {
        const err = await res.json();
        toast.error(err.error || "Action failed");
      }
    } catch (e) {
      toast.error("An error occurred");
    } finally {
      setProcessingId(null);
    }
  };

  const renderInvitationList = (status: string) => {
    const list = invitations.filter(inv => inv.status === status);

    if (list.length === 0) {
      return (
        <Card className="flex flex-col items-center justify-center p-32 text-center bg-white rounded-[5rem] border border-slate-100 shadow-3xl shadow-slate-200/40 relative overflow-hidden group border-dashed animate-in zoom-in-95 duration-700">
          <div className="absolute top-0 right-0 p-40 opacity-[0.01] pointer-events-none group-hover:scale-[2] transition-transform duration-[3000ms]"><Mail className="w-64 h-64" /></div>
          <div className="bg-emerald-50 p-12 rounded-[4rem] mb-10 shadow-inner relative group-hover:scale-110 transition-transform">
             <div className="absolute inset-0 bg-emerald-400/10 rounded-[4rem] blur-3xl animate-pulse" />
             <Mail className="w-20 h-20 text-emerald-500 relative z-10" />
          </div>
          <h2 className="text-4xl font-black text-slate-900 mb-4 tracking-tighter uppercase leading-none">Inbox Empty</h2>
          <p className="text-slate-400 font-bold text-sm max-w-sm mb-12 uppercase tracking-widest italic leading-relaxed">
             No {status.toLowerCase()} invitations received yet. Monitor your regional coordination channel for professional service requests.
          </p>
        </Card>
      );
    }

    return (
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
        {list.map(inv => (
          <Card key={inv.id} className="p-10 rounded-[4rem] border-slate-100 hover:border-emerald-200 transition-all duration-500 hover:shadow-[0_40px_100px_-20px_rgba(16,185,129,0.1)] bg-white group relative shadow-xl shadow-slate-200/10">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-8 mb-10">
              <Avatar className="w-24 h-24 border-8 border-white shadow-2xl shadow-slate-200 ring-2 ring-slate-100 group-hover:scale-110 transition-transform duration-700">
                <AvatarImage src={inv.sender.image || undefined} />
                <AvatarFallback className="bg-slate-50 text-slate-400 font-black text-3xl uppercase">
                  {inv.sender.name?.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-4">
                  <h3 className="text-2xl font-black text-slate-900 group-hover:text-emerald-600 transition-colors uppercase leading-none tracking-tight">{inv.sender.name}</h3>
                  <Badge className="bg-blue-600 text-white border-none rounded-xl px-4 h-7 font-black text-[10px] uppercase tracking-widest">Guardian Station</Badge>
                </div>
                <div className="flex items-center gap-4 text-slate-400 text-[10px] font-black uppercase tracking-widest italic">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-emerald-500" />
                    Registry: {formatDate(new Date(inv.createdAt))}
                  </div>
                  <span>•</span>
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-blue-500" />
                    Coordination Invite
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 p-8 rounded-[3rem] border border-slate-100 mb-10 shadow-inner relative overflow-hidden">
               <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none group-hover:scale-110 transition-transform"><Smartphone className="w-24 h-24" /></div>
               <p className="text-slate-600 text-[15px] font-bold leading-relaxed mb-6 italic">
                Incoming request to deliver care for <strong className="text-slate-900 font-black uppercase">{inv.metadata.recipientName}</strong>, orchestrated by <strong className="text-slate-800 font-black uppercase">{inv.sender.name}</strong>.
               </p>
               <div className="flex items-center gap-3 text-slate-400 text-[10px] font-black uppercase tracking-widest italic">
                <MapPin className="w-4 h-4 text-emerald-400" />
                Regional Hub Service Required
              </div>
            </div>

            <div className="flex flex-wrap gap-4">
              {inv.status === "PENDING" ? (
                <>
                  <Button 
                    onClick={() => handleAction(inv.token, "ACCEPTED", inv.id)} 
                    disabled={processingId === inv.id}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 h-16 rounded-[2rem] font-black text-white shadow-2xl shadow-emerald-500/20 gap-3 transition-all active:scale-95 group uppercase text-[11px] tracking-widest"
                  >
                    {processingId === inv.id ? "SYCHRONIZING..." : <><CheckCircle2 className="w-6 h-6 group-hover:scale-110 transition-transform" /> Accept Registry</>}
                  </Button>
                  <Button 
                    variant="ghost" 
                    onClick={() => handleAction(inv.token, "REJECTED", inv.id)} 
                    disabled={processingId === inv.id}
                    className="flex-1 h-16 rounded-[2rem] font-black text-rose-500 bg-slate-50 hover:bg-rose-50 border border-slate-100 uppercase text-[11px] tracking-widest"
                  >
                    Abort Node
                  </Button>
                </>
              ) : inv.status === "ACCEPTED" ? (
                <div className="w-full flex items-center gap-4">
                  <Badge className="bg-emerald-100 text-emerald-600 h-16 px-10 rounded-[2rem] font-black flex items-center gap-4 border-none shadow-xl flex-1 justify-center uppercase text-[11px] tracking-[0.2em]">
                    <ShieldCheck className="w-6 h-6" />
                    REGISTRY_ACCEPTED
                  </Badge>
                  <Link href="/caregiver/dashboard" className="contents">
                    <Button variant="ghost" className="h-16 w-16 p-0 rounded-[2rem] bg-slate-50 text-slate-400 border border-slate-100 hover:bg-white hover:text-blue-600 hover:border-blue-100 transition-all shadow-sm group">
                       <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                </div>
              ) : (
                <Badge className="w-full bg-rose-50 text-rose-500 h-16 px-10 rounded-[2rem] font-black flex items-center gap-4 border-none shadow-sm justify-center uppercase text-[11px] tracking-[0.2em]">
                  <XCircle className="w-6 h-6" />
                  STATION_ABORTED
                </Badge>
              )}
            </div>
          </Card>
        ))}
      </div>
    );
  };

  if (loading && invitations.length === 0) {
    return (
      <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in duration-1000 p-8 pt-4">
        <div className="bg-white p-10 rounded-[4rem] border border-slate-100 shadow-sm flex justify-between items-center">
           <div className="space-y-3">
              <Skeleton className="h-10 w-64 rounded-2xl" />
              <Skeleton className="h-4 w-48 rounded-lg" />
           </div>
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-80 rounded-[4rem]" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 p-8 pt-4">
      {/* Header Section */}
      <div className="bg-white p-10 rounded-[4rem] border border-slate-100 shadow-xl shadow-slate-200/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-10 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-12 opacity-[0.015] pointer-events-none group-hover:scale-110 transition-transform"><Activity className="w-24 h-24" /></div>
        <div className="flex items-center gap-8">
          <div className="bg-emerald-50 p-6 rounded-[2.5rem] shadow-inner ring-1 ring-emerald-100/50 group-hover:scale-110 transition-transform duration-500">
            <Mail className="w-10 h-10 text-emerald-500" />
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter leading-none uppercase">Care Invitations</h1>
            <p className="text-[12px] font-black text-slate-400 uppercase tracking-widest italic">Manage and review your professional service registry mission requests</p>
          </div>
        </div>

        <Tabs defaultValue="PENDING" className="w-full md:w-auto">
          <TabsList className="grid w-full md:w-[600px] grid-cols-3 p-2 bg-slate-50 rounded-[2.25rem] h-20 border border-slate-100 shadow-inner">
            <TabsTrigger value="PENDING" className="rounded-2xl font-black text-[11px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-emerald-600 data-[state=active]:shadow-2xl transition-all h-full scale-[0.85] data-[state=active]:scale-100">Live Inbox</TabsTrigger>
            <TabsTrigger value="ACCEPTED" className="rounded-2xl font-black text-[11px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-emerald-600 data-[state=active]:shadow-2xl transition-all h-full scale-[0.85] data-[state=active]:scale-100">Registry Sync</TabsTrigger>
            <TabsTrigger value="REJECTED" className="rounded-2xl font-black text-[11px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-emerald-600 data-[state=active]:shadow-2xl transition-all h-full scale-[0.85] data-[state=active]:scale-100">Aborted Nodes</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="relative">
        <Tabs defaultValue="PENDING" className="w-full">
          <TabsContent value="PENDING" className="animate-in fade-in slide-in-from-bottom-6 duration-700 m-0">
            {renderInvitationList("PENDING")}
          </TabsContent>
          <TabsContent value="ACCEPTED" className="animate-in fade-in slide-in-from-bottom-6 duration-700 m-0">
            {renderInvitationList("ACCEPTED")}
          </TabsContent>
          <TabsContent value="REJECTED" className="animate-in fade-in slide-in-from-bottom-6 duration-700 m-0">
            {renderInvitationList("REJECTED")}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
