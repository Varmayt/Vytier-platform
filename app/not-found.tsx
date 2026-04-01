"use client";
import Link from "next/link";
import { AlertCircle, ChevronRight, Home, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center animate-in fade-in zoom-in-95 duration-700">
      <div className="relative group mb-12">
        <div className="absolute inset-0 bg-rose-500/10 rounded-[3.5rem] blur-3xl group-hover:blur-[4rem] transition-all" />
        <div className="bg-white p-12 rounded-[3.5rem] shadow-2xl shadow-rose-500/10 border border-rose-100 relative z-10 scale-105 group-hover:scale-110 transition-transform duration-700">
          <ShieldAlert className="w-24 h-24 text-rose-500 animate-pulse" />
        </div>
      </div>
      
      <div className="space-y-6 max-w-lg mb-12">
        <h1 className="text-5xl font-black text-slate-900 leading-none uppercase tracking-tighter">Coordination Loss</h1>
        <p className="text-slate-400 font-bold text-[14px] leading-relaxed uppercase tracking-widest italic px-8">
           Signal ID 404: The requested coordination node is currently unavailable or has been removed from the regional registry.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <Link href="/" className="contents">
          <Button className="h-16 px-10 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-lg gap-3 shadow-2xl shadow-blue-500/20 active:scale-95 transition-all">
             Return to Base Station <Home className="w-5 h-5" />
          </Button>
        </Link>
        <Button variant="ghost" onClick={() => window.history.back()} className="h-16 px-10 rounded-2xl text-slate-400 font-black text-lg hover:bg-slate-100/50 gap-3 border-2 border-transparent hover:border-slate-100">
           Go Back <ChevronRight className="w-5 h-5" />
        </Button>
      </div>

      <div className="mt-24 flex gap-6 text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">
         <span>Node ID: 404</span>
         <span>•</span>
         <span>Registry Error</span>
         <span>•</span>
         <span>Status: Offline</span>
      </div>
    </div>
  );
}
