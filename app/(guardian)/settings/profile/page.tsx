"use client";
import { useState, useEffect } from "react";
import { 
  User, 
  MapPin, 
  Phone, 
  Camera, 
  Save, 
  ChevronLeft,
  BadgeCheck,
  ShieldCheck,
  Smartphone,
  AlertCircle
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useUser } from "@clerk/nextjs";

export default function ProfileSettingsPage() {
  const router = useRouter();
  const { user: clerkUser, isLoaded } = useUser();
  const [dbUser, setDbUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, [isLoaded]);

  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/me");
      if (res.ok) setDbUser(await res.json());
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      if (res.ok) {
        const { url } = await res.json();
        setDbUser({ ...dbUser, avatarUrl: url });
        toast.success("Identity image uploaded");
      }
    } catch (error) {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/users/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: dbUser.name,
          phone: dbUser.phone,
          avatarUrl: dbUser.avatarUrl,
        }),
      });
      if (res.ok) {
        toast.success("Profile registry updated successfully");
        await clerkUser?.update({
           firstName: dbUser.name.split(" ")[0],
           lastName: dbUser.name.split(" ").slice(1).join(" "),
        });
      }
    } catch (error) {
      toast.error("Failed to update profile registry");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !isLoaded) {
    return (
      <div className="max-w-4xl mx-auto space-y-8 p-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-[600px] w-full rounded-[3rem]" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 p-4 pb-24">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => router.push("/settings")} className="h-12 w-12 rounded-2xl p-0 border border-slate-100 hover:bg-slate-50 transition-all group">
          <ChevronLeft className="w-6 h-6 text-slate-400 group-hover:text-blue-600 transition-colors" />
        </Button>
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight leading-none mb-1">Profile Coordination</h1>
          <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">Identify your coordination station</p>
        </div>
      </div>

      <Card className="rounded-[3rem] border-slate-100 bg-white shadow-2xl shadow-slate-200/40 p-12 overflow-hidden relative group">
        <div className="absolute top-0 right-0 p-12 opacity-[0.02] scale-[2] pointer-events-none group-hover:rotate-12 transition-transform duration-700"><ShieldCheck className="w-32 h-32" /></div>
        
        <form onSubmit={handleSubmit} className="space-y-12 relative z-10">
          {/* Avatar Section */}
          <div className="flex flex-col md:flex-row items-center gap-10">
            <div className="relative group/avatar">
              <Avatar className="w-40 h-40 border-8 border-white shadow-2xl shadow-slate-200 ring-1 ring-slate-100 scale-105 group-hover/avatar:scale-110 transition-transform duration-500">
                <AvatarImage src={dbUser.avatarUrl || dbUser.image} />
                <AvatarFallback className="bg-blue-50 text-blue-600 text-4xl font-black">{dbUser.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <label htmlFor="avatar-upload" className="absolute bottom-1 right-1 bg-slate-900 text-white p-4 rounded-3xl cursor-pointer shadow-xl hover:bg-blue-600 transition-all active:scale-95 border-4 border-white">
                <Camera className={cn("w-6 h-6", uploading && "animate-pulse")} />
                <input id="avatar-upload" type="file" className="hidden" accept="image/*" onChange={handleUpload} disabled={uploading} />
              </label>
            </div>
            <div className="space-y-4 text-center md:text-left">
               <h3 className="text-2xl font-black text-slate-900 leading-none">Identity Visual</h3>
               <p className="text-xs text-slate-400 font-medium leading-relaxed italic max-w-sm">
                  Upload a professional identification image for care coordination verification. High-contrast PNG or JPG recommended.
               </p>
               <Badge className="bg-blue-100/50 text-blue-600 border-none font-bold text-[8px] px-4 py-1.5 rounded-full uppercase tracking-widest">STATION_IDENTIFIER_01</Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 border-t border-slate-50 pt-12">
            <div className="space-y-3">
              <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 ml-1 flex items-center gap-2">
                 <User className="w-3 h-3 text-blue-500" /> Full Coordination Name
              </Label>
              <Input 
                value={dbUser.name} 
                onChange={e => setDbUser({...dbUser, name: e.target.value})}
                className="h-16 rounded-2xl bg-slate-50 border-none px-6 font-black text-slate-900 focus-visible:ring-blue-500 shadow-sm transition-all"
                placeholder="Ex. Vincent Coordinator"
              />
            </div>
            <div className="space-y-3">
              <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 ml-1 flex items-center gap-2">
                 <Phone className="w-3 h-3 text-emerald-500" /> Professional Phone
              </Label>
              <Input 
                value={dbUser.phone || ""} 
                onChange={e => setDbUser({...dbUser, phone: e.target.value})}
                className="h-16 rounded-2xl bg-slate-50 border-none px-6 font-black text-slate-900 focus-visible:ring-blue-500 shadow-sm transition-all"
                placeholder="+1 (555) 000-0000"
              />
            </div>
          </div>

          <div className="div-y divide-slate-50 pt-6">
             <div className="bg-amber-50 p-6 rounded-[2.5rem] border border-amber-100 flex gap-5 items-start">
                <AlertCircle className="w-6 h-6 text-amber-500 shrink-0" />
                <p className="text-xs text-amber-900/60 font-bold italic leading-relaxed">
                   Synchronizing these changes will update your global Vytier identity across all coordination dashboards. Please ensure phone details are accurate for emergency escalation protocols.
                </p>
             </div>
          </div>

          <div className="pt-10 flex justify-end">
            <Button disabled={submitting} className="rounded-3xl h-16 px-10 bg-blue-600 hover:bg-blue-700 font-black tracking-tight text-white shadow-2xl shadow-blue-500/20 group transition-all active:scale-95 disabled:opacity-50">
               {submitting ? "Synchronizing..." : "Synchronize Station Data"}
               <Save className="w-5 h-5 ml-3 group-hover:rotate-12 transition-transform" />
            </Button>
          </div>
        </form>
      </Card>

      {/* Security Info Card */}
      <div className="bg-slate-900 p-10 rounded-[3.5rem] border border-white/10 flex flex-col md:flex-row items-center gap-10 text-center md:text-left relative overflow-hidden group">
         <div className="bg-white/10 p-6 rounded-[2rem] backdrop-blur-3xl border border-white/10 shadow-2xl">
            <BadgeCheck className="w-10 h-10 text-blue-400 animate-pulse" />
         </div>
         <div className="flex-1">
            <h3 className="text-2xl font-black text-white mb-2 leading-none tracking-tight">Verified Signal Status</h3>
            <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-3xl italic">
               Your workstation signal is currently verified and synced with Clerk Identity services. All changes undergo station validation before being pushed to the regional coordinate registry. 
            </p>
         </div>
      </div>
    </div>
  );
}
