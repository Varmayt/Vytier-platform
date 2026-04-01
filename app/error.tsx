"use client";
import { useEffect } from "react";
import { AlertTriangle, RefreshCcw, ShieldAlert, Terminal, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-slate-900 border-8 border-rose-500/20 flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-1000 relative overflow-hidden">
      
      {/* Background Matrix Signal Effect (Subtle) */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none select-none">
         {Array.from({ length: 200 }).map((_, i) => (
            <span key={i} className="absolute text-[8px] font-black text-white" style={{ 
               left: `${Math.random() * 100}%`, 
               top: `${Math.random() * 100}%`,
               animationDelay: `${Math.random() * 5}s`
            }}>
               {Math.random() > 0.5 ? "1" : "0"}
            </span>
         ))}
      </div>

      <div className="bg-rose-500/10 p-12 rounded-[4rem] border border-rose-500/20 mb-12 shadow-[0_0_100px_-20px_rgba(239,68,68,0.3)] group hover:scale-105 transition-transform duration-700">
         <ShieldAlert className="w-24 h-24 text-rose-500 animate-[pulse_2s_infinite]" />
      </div>

      <div className="space-y-6 max-w-2xl mb-16 relative z-10">
         <h1 className="text-4xl lg:text-6xl font-black text-white leading-none uppercase tracking-tighter">Signal Corruption</h1>
         <div className="bg-white/5 backdrop-blur-3xl border border-white/10 p-8 rounded-3xl space-y-4">
            <p className="text-rose-400 font-extrabold text-[12px] uppercase tracking-[0.3em] italic">Station Failure Logged</p>
            <p className="text-slate-300 font-bold text-sm leading-relaxed max-w-md mx-auto italic">
              "System coordination has encountered an unexpected signal anomaly. Regional registry data remains secure, but base station processing has paused."
            </p>
            {process.env.NODE_ENV === "development" && (
              <div className="mt-8 pt-8 border-t border-white/5 text-left font-mono text-[10px] text-rose-400/60 overflow-hidden line-clamp-4">
                 > Error: {error.message || "Unknown coordination fault"} <br/>
                 > Digest: {error.digest || "NO_DIGEST"}
              </div>
            )}
         </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-6 relative z-10">
         <Button 
           onClick={() => reset()} 
           className="h-20 px-12 rounded-[2rem] bg-rose-600 hover:bg-rose-700 text-white font-black text-xl gap-4 shadow-3xl shadow-rose-500/30 active:scale-95 transition-all group"
         >
            Force Signal Reset <RefreshCcw className="w-6 h-6 group-hover:rotate-180 transition-transform duration-700" />
         </Button>
         <Button 
            variant="ghost" 
            onClick={() => window.location.href = "/"}
            className="h-20 px-12 rounded-[2rem] bg-white/5 border border-white/10 text-white font-black text-xl hover:bg-white/10 transition-all"
         >
            Abort Coordination
         </Button>
      </div>

      <div className="mt-24 flex items-center gap-12 text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] italic opacity-50">
         <div className="flex items-center gap-2"><Activity className="w-4 h-4 text-rose-500" /> Monitoring Active</div>
         <div className="flex items-center gap-2"><Terminal className="w-4 h-4 text-blue-500" /> Registry Logged</div>
      </div>
    </div>
  );
}
