"use client";
import Link from "next/link";
import { Plus, User, Heart, ClipboardList, ChevronRight, MoreHorizontal, UserPlus, ShieldPlus, Activity, ShieldCheck, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useRecipients, Recipient } from "@/hooks/useRecipients";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { RecipientCardSkeleton } from "@/components/shared/Skeletons";
import { differenceInYears } from "date-fns";

export default function RecipientsPage() {
  const { recipients, loading } = useRecipients();

  const calculateAge = (dob: string | null | undefined) => {
    if (!dob) return null;
    return differenceInYears(new Date(), new Date(dob));
  };

  if (loading) {
    return (
      <div className="space-y-12 p-4">
        <div className="flex justify-between items-center bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm">
          <div className="space-y-3">
             <div className="h-10 w-64 bg-slate-100 rounded-2xl animate-pulse" />
             <div className="h-4 w-48 bg-slate-50 rounded-lg animate-pulse" />
          </div>
          <div className="h-14 w-40 bg-slate-100 rounded-2xl animate-pulse" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {[1, 2, 3, 4].map((i) => (
            <RecipientCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (recipients.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-10 bg-white rounded-[4rem] border border-slate-100 shadow-2xl shadow-slate-200/40 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-20 opacity-[0.02] pointer-events-none group-hover:rotate-12 transition-transform"><UserPlus className="w-48 h-48" /></div>
        <div className="bg-amber-50 p-10 rounded-[3rem] mb-10 shadow-inner relative group-hover:scale-110 transition-transform">
           <div className="absolute inset-0 bg-blue-400/10 rounded-[3rem] blur-3xl animate-pulse" />
           <ShieldPlus className="w-16 h-16 text-amber-500 relative z-10" />
        </div>
        <h2 className="text-4xl font-black text-slate-900 mb-4 tracking-tighter uppercase">Registry Empty</h2>
        <p className="text-slate-400 font-bold text-sm max-w-sm mb-12 uppercase tracking-widest italic leading-relaxed">
           Add your first care recipient to initiate a secure coordination node for localized team management.
        </p>
        <Link href="/guardian/recipients/add" className="contents">
          <Button className="bg-blue-600 hover:bg-blue-700 h-16 px-12 rounded-3xl font-black text-xl text-white shadow-2xl shadow-blue-500/30 transition-all active:scale-95 group">
            Log New Recipient <Plus className="w-6 h-6 ml-3 group-hover:rotate-90 transition-transform" />
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 p-4">
      {/* Header Section */}
      <div className="bg-white p-10 rounded-[4rem] border border-slate-100 shadow-xl shadow-slate-200/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-10 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-12 opacity-[0.015] pointer-events-none group-hover:scale-110 transition-transform"><Activity className="w-24 h-24" /></div>
        <div className="space-y-2">
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter leading-none flex items-center gap-4">
             Registry Nodes <Badge className="bg-blue-600 text-white border-none rounded-xl px-3 font-black text-[12px] h-7">{recipients.length}</Badge>
          </h1>
          <p className="text-[12px] font-black text-slate-400 uppercase tracking-widest italic">Operational Coordination oversight for {recipients.length} participants</p>
        </div>
        <Link href="/guardian/recipients/add" className="contents">
          <Button className="bg-slate-900 hover:bg-slate-800 h-16 px-10 rounded-[2rem] font-black text-white flex items-center gap-3 shadow-2xl shadow-slate-900/20 transition-all hover:-translate-y-1 active:scale-95 group">
            <UserPlus className="w-6 h-6 group-hover:scale-110 transition-transform" />
            Add Station Node
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
        {recipients.map((recipient) => {
          const age = calculateAge(recipient.dateOfBirth);
          return (
            <Card key={recipient.id} className="group overflow-hidden rounded-[3.5rem] border-slate-100 hover:border-blue-200 transition-all duration-500 hover:shadow-[0_40px_100px_-20px_rgba(37,99,235,0.1)] bg-white p-2 relative shadow-xl shadow-slate-200/10">
              <div className="p-8 pb-4">
                <div className="flex justify-between items-start mb-10">
                  <div className="flex items-center gap-8">
                    <Avatar className="w-24 h-24 border-8 border-white shadow-2xl shadow-slate-200 ring-2 ring-slate-100 group-hover:scale-110 transition-transform duration-700">
                      <AvatarFallback className="bg-slate-50 text-slate-400 font-black text-3xl uppercase">
                        {recipient.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="space-y-3">
                      <h3 className="text-2xl font-black text-slate-900 tracking-tighter group-hover:text-blue-600 transition-colors uppercase leading-none">
                        {recipient.name}
                      </h3>
                      <div className="flex items-center gap-3">
                        <Badge className="bg-emerald-100 text-emerald-600 border-none font-black text-[10px] px-3 h-6 uppercase tracking-tight">Active Node</Badge>
                        {age !== null && (
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-3 h-6 flex items-center rounded-lg border border-slate-100">
                             {age} YRS
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="text-slate-300 hover:bg-slate-50 rounded-2xl h-12 w-12 group-hover:text-slate-900 transition-all">
                    <MoreHorizontal className="w-6 h-6" />
                  </Button>
                </div>

                <div className="space-y-10">
                  <div className="bg-slate-50 p-6 rounded-[2.5rem] border border-slate-100 shadow-inner">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                       <ShieldCheck className="w-3.5 h-3.5 text-blue-500" /> Registry Conditions
                    </p>
                    <div className="flex flex-wrap gap-3">
                      {recipient.healthConditions.map((condition) => (
                        <Badge key={condition} className="bg-white text-slate-900 border-slate-100 rounded-xl px-4 py-1.5 text-[11px] font-black shadow-sm uppercase tracking-tight">
                          {condition}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-6">
                    <Link href={`/guardian/recipients/${recipient.id}`} className="contents">
                      <Button variant="ghost" className="h-16 rounded-[1.75rem] bg-blue-50 text-blue-600 font-black text-[11px] uppercase tracking-widest gap-3 hover:bg-blue-600 hover:text-white transition-all shadow-sm border border-blue-100/50 group/btn">
                        <User className="w-5 h-5 group-hover/btn:scale-110" /> Profile
                      </Button>
                    </Link>
                    <Link href={`/guardian/recipients/${recipient.id}/care-plan`} className="contents">
                       <Button variant="ghost" className="h-16 rounded-[1.75rem] bg-emerald-50 text-emerald-600 font-black text-[11px] uppercase tracking-widest gap-3 hover:bg-emerald-600 hover:text-white transition-all shadow-sm border border-emerald-100/50 group/btn">
                         <ClipboardList className="w-5 h-5 group-hover/btn:scale-110" /> Plan
                       </Button>
                    </Link>
                    <Link href={`/guardian/recipients/${recipient.id}/care-team`} className="contents">
                       <Button variant="ghost" className="h-16 rounded-[1.75rem] bg-amber-50 text-amber-600 font-black text-[11px] uppercase tracking-widest gap-3 hover:bg-amber-600 hover:text-white transition-all shadow-sm border border-amber-100/50 group/btn">
                         <Heart className="w-5 h-5 group-hover/btn:scale-110" /> Team
                       </Button>
                    </Link>
                  </div>
                </div>
              </div>
              
              <Link href={`/guardian/recipients/${recipient.id}`} className="block bg-slate-900 mx-2 mb-2 p-5 rounded-b-[2.5rem] text-center hover:bg-blue-600 transition-all group/footer ring-1 ring-white/10 shadow-3xl">
                <span className="text-[10px] font-black text-slate-400 group-hover:text-white flex items-center justify-center gap-3 uppercase tracking-[0.2em] transition-all">
                  Synchronize Station Data <ChevronRight className="w-4 h-4 translate-x-0 group-hover:translate-x-2 transition-transform" />
                </span>
              </Link>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
