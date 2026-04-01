"use client";
import { 
  User, 
  ShieldCheck, 
  Smartphone, 
  Bell, 
  AlertCircle, 
  ChevronRight,
  Heart,
  Lock,
  MessageSquare,
  Activity
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function GuardianSettingsRoot() {
  const settingsOptions = [
    {
      id: "profile",
      title: "Profile Data",
      description: "Manage your professional identification, phone status, and avatar coordination.",
      icon: <User className="w-6 h-6 text-blue-500" />,
      link: "/settings/profile",
      activeBadge: "STATION ACTIVE"
    },
    {
      id: "emergency",
      title: "Emergency Registry",
      description: "Assemble and verify your secondary coordination contacts for immediate escalation.",
      icon: <AlertCircle className="w-6 h-6 text-rose-500" />,
      link: "/settings/emergency-contacts",
      activeBadge: "CRITICAL HUD"
    },
    {
      id: "devices",
      title: "Connected Devices",
      description: "Review trusted coordinator sessions and secure your workstation registry.",
      icon: <Smartphone className="w-6 h-6 text-emerald-500" />,
      link: "/settings/devices",
      activeBadge: "TRUSTED NODES"
    },
    {
      id: "notifications",
      title: "Signal Preferences",
      description: "Customize your real-time coordination alerts and channel delivery protocols.",
      icon: <Bell className="w-6 h-6 text-amber-500" />,
      link: "/settings", // UI only for now
      activeBadge: "SIGNAL OPS",
      locked: true
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-700 p-4 pb-24">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-none">Security & Registry</h1>
        <p className="text-slate-500 font-medium">Configure your professional coordination settings and trusted workstation registry.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {settingsOptions.map((option) => (
          <Card key={option.id} className={cn(
            "p-10 rounded-[3rem] border-slate-100 bg-white shadow-xl shadow-slate-200/20 flex flex-col justify-between group transition-all duration-300 relative overflow-hidden h-full",
            option.locked ? "opacity-60 grayscale cursor-not-allowed" : "hover:shadow-2xl hover:border-blue-100"
          )}>
            <div className="absolute top-0 right-0 p-10 opacity-[0.03] pointer-events-none group-hover:scale-110 transition-transform">{option.icon}</div>
            
            <div className="space-y-6 flex-1">
               <div className="flex justify-between items-start">
                  <div className="bg-slate-50 p-4 rounded-2xl group-hover:bg-blue-50 transition-colors">{option.icon}</div>
                  <Badge variant="ghost" className="text-[8px] font-black uppercase tracking-widest bg-slate-100 text-slate-500 py-1 px-3 rounded-md">{option.activeBadge}</Badge>
               </div>
               
               <div className="space-y-2">
                  <h3 className="text-xl font-black text-slate-900 flex items-center gap-2 group-hover:text-blue-600 transition-colors">
                     {option.title}
                     {option.locked && <Lock className="w-3.5 h-3.5 text-slate-400" />}
                  </h3>
                  <p className="text-[13px] text-slate-400 font-medium leading-relaxed italic">{option.description}</p>
               </div>
            </div>

            <div className="mt-10">
               {option.locked ? (
                 <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest pl-1">Configuration Locked</p>
               ) : (
                 <Link href={option.link} className="contents">
                    <Button variant="ghost" className="w-full rounded-2xl h-14 bg-slate-900 hover:bg-slate-800 text-white font-bold gap-3 group/btn">
                       Manage Coordination <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                    </Button>
                 </Link>
               )}
            </div>
          </Card>
        ))}
      </div>

      <div className="bg-blue-500/5 p-8 rounded-[3rem] border border-blue-500/10 flex flex-col md:flex-row items-center gap-8 text-center md:text-left relative overflow-hidden group">
         <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-blue-100">
            <ShieldCheck className="w-10 h-10 text-blue-500 group-hover:scale-110 transition-transform" />
         </div>
         <div className="flex-1">
            <h3 className="text-xl font-black text-blue-900 mb-1 leading-none">Vytier Coordination Trust</h3>
            <p className="text-blue-900/60 text-sm font-medium leading-relaxed italic">
               Your registry data is encrypted and coordinated using industry-standard healthcare protocols. We never share your professional identity without explicit workstation authorization.
            </p>
         </div>
         <Badge className="bg-blue-100/50 text-blue-600 border-none font-bold text-[9px] px-4 py-1.5 rounded-full uppercase tracking-widest">VERIFIED REGISTRY</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12 items-center">
         <div className="flex flex-col items-center gap-3 opacity-30 grayscale saturate-0">
            <div className="bg-slate-100 p-4 rounded-full"><Lock className="w-6 h-6" /></div>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">TLS 1.3 Encryption</p>
         </div>
         <div className="flex flex-col items-center gap-3 opacity-30 grayscale saturate-0">
            <div className="bg-slate-100 p-4 rounded-full"><MessageSquare className="w-6 h-6" /></div>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Signal Integrity</p>
         </div>
         <div className="flex flex-col items-center gap-3 opacity-30 grayscale saturate-0">
            <div className="bg-slate-100 p-4 rounded-full"><Activity className="w-6 h-6" /></div>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Uptime: 99.99%</p>
         </div>
      </div>
    </div>
  );
}
