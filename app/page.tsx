import Image from "next/image";
import Link from "next/link";
import { 
  ArrowRight, 
  ShieldCheck, 
  Calendar, 
  MessageSquare, 
  Heart, 
  Activity, 
  Bell, 
  Users,
  CheckCircle2,
  ChevronRight,
  Stethoscope,
  UserPlus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-white selection:bg-blue-100 selection:text-blue-900">
      
      {/* 1. Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden bg-gradient-to-b from-[#F8FAFF] to-white">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full opacity-[0.03] pointer-events-none">
           <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-repeat opacity-20" />
        </div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="flex-1 space-y-10 animate-in fade-in slide-in-from-left-8 duration-1000">
              <Badge className="bg-blue-50 text-blue-600 border-blue-100 px-4 py-1.5 rounded-full font-black text-[10px] uppercase tracking-widest shadow-sm">
                 Vytier Coordination v2.0
              </Badge>
              <h1 className="text-6xl lg:text-7xl font-black text-slate-900 leading-[0.95] tracking-tight">
                Coordinated Care <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 italic">For Those Who</span> <br/>
                Matter Most
              </h1>
              <p className="text-xl text-slate-500 font-medium leading-relaxed max-w-xl">
                Vytier connects guardians, professional caregivers, and recipients in one unified station. Orchestrate clinical sessions, manage care plans, and ensure signal integrity across the entire care lifecycle.
              </p>
              <div className="flex flex-wrap gap-4 pt-4">
                <Link href="/sign-up?role=GUARDIAN">
                  <Button className="h-16 px-10 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-lg shadow-2xl shadow-blue-500/30 group transition-all active:scale-95">
                    Get Started as Guardian <ArrowRight className="ml-3 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Link href="/sign-up?role=CAREGIVER">
                  <Button variant="outline" className="h-16 px-10 rounded-2xl border-slate-200 bg-white text-slate-900 font-black text-lg hover:bg-slate-50 transition-all active:scale-95 border-2">
                    Join as Caregiver
                  </Button>
                </Link>
              </div>
              <div className="flex items-center gap-6 pt-8 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
                 <div className="flex -space-x-3">
                    {[1,2,3,4].map(i => (
                       <div key={i} className="w-10 h-10 rounded-full bg-slate-200 border-4 border-white overflow-hidden shadow-sm">
                          <img src={`https://i.pravatar.cc/100?img=${i+10}`} alt="User" />
                       </div>
                    ))}
                 </div>
                 <p className="text-[11px] font-black uppercase tracking-widest text-slate-400">Trusted by 2,000+ Coordination Nodes</p>
              </div>
            </div>
            <div className="flex-1 relative animate-in fade-in zoom-in duration-1000 delay-300">
               <div className="absolute inset-0 bg-blue-500/20 rounded-[4rem] blur-3xl -z-10 translate-x-10 translate-y-10" />
               <div className="rounded-[4rem] overflow-hidden shadow-[0_40px_100px_-20px_rgba(37,99,235,0.2)] border-8 border-white ring-1 ring-slate-100">
                  <Image 
                    src="/hero.png" 
                    width={800} 
                    height={800} 
                    alt="Vytier Coordinated Care Illustration" 
                    className="w-full object-cover"
                    priority
                  />
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. How It Works Section */}
      <section className="py-32 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center space-y-4 mb-24">
             <h4 className="text-[10px] font-black text-blue-500 uppercase tracking-[0.3em]">Operational Protocol</h4>
             <h2 className="text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">One Platform. Three Unified Roles.</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              {
                role: "Guardian",
                title: "Manage Care",
                icon: <UserPlus className="w-10 h-10" />,
                description: "Coordinate entire care teams, manage clinical plans, and receive real-time signal updates for your recipients.",
                color: "blue"
              },
              {
                role: "Caregiver",
                title: "Deliver Care",
                icon: <Stethoscope className="w-10 h-10" />,
                description: "Access structured care plans, track clinical hours via clock-in telemetry, and submit professional care notes.",
                color: "emerald"
              },
              {
                role: "Recipient",
                title: "Receive Care",
                icon: <Heart className="w-10 h-10" />,
                description: "Receive personalized attention back by data, with secure access to their own coordination schedule and records.",
                color: "rose"
              }
            ].map((item) => (
              <Card key={item.role} className="p-10 rounded-[3rem] border-slate-100 bg-white shadow-xl shadow-slate-200/20 hover:shadow-2xl transition-all duration-500 group border-t-4 border-t-transparent hover:border-t-blue-500">
                <div className={`w-20 h-20 rounded-[2rem] bg-${item.color}-50 flex items-center justify-center text-${item.color}-600 mb-8 transition-transform group-hover:scale-110 group-hover:rotate-6`}>
                   {item.icon}
                </div>
                <h3 className="text-2xl font-black text-slate-900 mb-4">{item.role}</h3>
                <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4 italic">{item.title}</h4>
                <p className="text-slate-500 font-medium leading-relaxed italic">{item.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Feature Highlights Grid */}
      <section className="py-32 bg-[#F9FAFB] border-y border-slate-100">
        <div className="container mx-auto px-6">
           <div className="flex flex-col lg:flex-row gap-20 items-end mb-24">
              <div className="flex-1 space-y-6">
                 <h4 className="text-[10px] font-black text-blue-500 uppercase tracking-[0.3em]">Core Orchestration</h4>
                 <h2 className="text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-none">High-Fidelity Coordination Features</h2>
              </div>
              <div className="flex-1">
                 <p className="text-slate-500 font-medium text-lg leading-relaxed italic">
                    Engineered for precision. Vytier provides the professional instrumentation required for advanced domestic and clinical care management.
                 </p>
              </div>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
             {[
               { title: "Plan Management", desc: "Atomic task-level care plans with frequency-based coordination signal tracking.", icon: <ClipboardList className="w-6 h-6 text-blue-500" /> },
               { title: "Real-Time Scheduling", desc: "Conflict-free workstation scheduling with sub-second participant notifications.", icon: <Calendar className="w-6 h-6 text-emerald-500" /> },
               { title: "Secure Signaling", desc: "End-to-end encrypted messaging between guardians and professional responders.", icon: <MessageSquare className="w-6 h-6 text-rose-500" /> },
               { title: "Clinical Registry", desc: "Persistent shift telemetry recorded with clock-in/out and digital observations.", icon: <CheckCircle2 className="w-6 h-6 text-indigo-500" /> },
               { title: "Identity Verification", desc: "Role-verified registry management with Clerk and Vytier station validation.", icon: <ShieldCheck className="w-6 h-6 text-amber-500" /> },
               { title: "Push Orchestration", desc: "Multi-channel alerts for coordination changes, sessions, and registry updates.", icon: <Bell className="w-6 h-6 text-cyan-500" /> }
             ].map((feature, i) => (
                <div key={i} className="p-8 rounded-[2.5rem] bg-white border border-slate-100 shadow-sm hover:shadow-xl transition-all group">
                   <div className="bg-slate-50 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-500">
                      {feature.icon}
                   </div>
                   <h3 className="text-xl font-black text-slate-900 mb-3">{feature.title}</h3>
                   <p className="text-[13px] text-slate-400 font-bold leading-relaxed italic uppercase tracking-tight">{feature.desc}</p>
                </div>
             ))}
           </div>
        </div>
      </section>

      {/* 4. Role CTA Cards */}
      <section className="py-32 bg-white overflow-hidden">
        <div className="container mx-auto px-6 relative">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="p-12 rounded-[4rem] bg-blue-600 text-white flex flex-col justify-between h-[500px] border-none shadow-3xl shadow-blue-500/20 relative group overflow-hidden">
               <Users className="absolute -top-10 -right-10 w-64 h-64 opacity-10 group-hover:scale-110 transition-transform duration-1000" />
               <div className="space-y-6 relative z-10">
                  <h3 className="text-3xl font-black leading-none uppercase tracking-tighter">Guardians</h3>
                  <p className="text-blue-100 text-lg font-medium leading-relaxed italic">The central coordination hub. Orchestrate care teams and recipient profiles with total signal clarity.</p>
               </div>
               <Link href="/sign-up?role=GUARDIAN">
                 <Button className="w-full h-16 rounded-[2rem] bg-white text-blue-600 font-black text-lg hover:bg-white/90 shadow-xl active:scale-95 transition-all">
                    Sign Up as Guardian
                 </Button>
               </Link>
            </Card>

            <Card className="p-12 rounded-[4rem] bg-emerald-600 text-white flex flex-col justify-between h-[500px] border-none shadow-3xl shadow-emerald-500/20 relative group overflow-hidden">
               <Stethoscope className="absolute -top-10 -right-10 w-64 h-64 opacity-10 group-hover:scale-110 transition-transform duration-1000" />
               <div className="space-y-6 relative z-10">
                  <h3 className="text-3xl font-black leading-none uppercase tracking-tighter">Caregivers</h3>
                  <p className="text-emerald-100 text-lg font-medium leading-relaxed italic">Professional clinical delivery. Access schedules, record observations, and manage your legacy registry.</p>
               </div>
               <Link href="/sign-up?role=CAREGIVER">
                 <Button className="w-full h-16 rounded-[2rem] bg-white text-emerald-600 font-black text-lg hover:bg-white/90 shadow-xl active:scale-95 transition-all">
                    Apply as Caregiver
                 </Button>
               </Link>
            </Card>

            <Card className="p-12 rounded-[4rem] bg-slate-900 text-white flex flex-col justify-between h-[500px] border-none shadow-3xl shadow-slate-900/20 relative group overflow-hidden">
               <ShieldCheck className="absolute -top-10 -right-10 w-64 h-64 opacity-10 group-hover:scale-110 transition-transform duration-1000" />
               <div className="space-y-6 relative z-10">
                  <h3 className="text-3xl font-black leading-none uppercase tracking-tighter">Recipients</h3>
                  <p className="text-slate-400 text-lg font-medium leading-relaxed italic">Seamless care experience. View session schedules and professional care notes in a secure environment.</p>
               </div>
               <Link href="/sign-up?role=RECIPIENT">
                 <Button className="w-full h-16 rounded-[2rem] bg-white text-slate-900 font-black text-lg hover:bg-white/90 shadow-xl active:scale-95 transition-all">
                    Activate Account
                 </Button>
               </Link>
            </Card>
          </div>
        </div>
      </section>

      {/* 5. Footer */}
      <footer className="py-20 bg-slate-50 border-t border-slate-100">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-start gap-16 mb-20">
            <div className="space-y-6 max-w-xs">
               <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-600 rounded-xl grid place-items-center shadow-lg shadow-blue-500/20">
                     <Activity className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-2xl font-black text-slate-900 tracking-tighter uppercase">Vytier</span>
               </div>
               <p className="text-slate-400 font-bold text-[13px] leading-relaxed uppercase tracking-widest italic">
                  Healthcare coordination, simplified. Industrial-grade instrumentation for participant coordination.
               </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-12">
               <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Protocol</h4>
                  <ul className="space-y-3 text-sm text-slate-400 font-bold uppercase tracking-tighter">
                     <li className="hover:text-blue-500 cursor-pointer transition-colors">Privacy Station</li>
                     <li className="hover:text-blue-500 cursor-pointer transition-colors">Platform Terms</li>
                     <li className="hover:text-blue-500 cursor-pointer transition-colors">Security Audit</li>
                  </ul>
               </div>
               <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Station</h4>
                  <ul className="space-y-3 text-sm text-slate-400 font-bold uppercase tracking-tighter">
                     <li className="hover:text-blue-500 cursor-pointer transition-colors">Guardian Portal</li>
                     <li className="hover:text-blue-500 cursor-pointer transition-colors">Caregiver Hub</li>
                     <li className="hover:text-blue-500 cursor-pointer transition-colors">Recipient Registry</li>
                  </ul>
               </div>
               <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Contact</h4>
                  <ul className="space-y-3 text-sm text-slate-400 font-bold uppercase tracking-tighter">
                     <li className="hover:text-blue-500 cursor-pointer transition-colors underline">ops@vytier.co</li>
                     <li className="hover:text-blue-500 cursor-pointer transition-colors underline">Station 01</li>
                  </ul>
               </div>
            </div>
          </div>
          <div className="pt-10 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-6">
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] italic">© 2026 Vytier Coordination station. All signal identifiers protected.</p>
             <div className="flex gap-6 text-slate-300">
                <ChevronRight className="w-4 h-4" />
                <ChevronRight className="w-4 h-4" />
                <ChevronRight className="w-4 h-4" />
             </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function ClipboardList({ className }: { className: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect width="8" height="4" x="8" y="2" rx="1" ry="1"/>
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
      <path d="M12 11h4"/>
      <path d="M12 16h4"/>
      <path d="M8 11h.01"/>
      <path d="M8 16h.01"/>
    </svg>
  );
}
