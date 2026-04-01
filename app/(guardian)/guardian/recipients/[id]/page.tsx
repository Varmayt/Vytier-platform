"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  Pencil, 
  Trash2, 
  ChevronLeft, 
  MapPin, 
  Calendar, 
  Heart, 
  Users, 
  ClipboardList, 
  FileText,
  Clock,
  ExternalLink,
  ChevronRight,
  MoreVertical,
  CheckCircle2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useRecipients, Recipient } from "@/hooks/useRecipients";
import { differenceInYears } from "date-fns";
import { cn, formatDate } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function RecipientDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { deleteRecipient } = useRecipients();
  const [recipient, setRecipient] = useState<Recipient | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchRecipient = async () => {
    try {
      const res = await fetch(`/api/recipients/${params.id}`);
      if (!res.ok) throw new Error("Not found");
      const data = await res.json();
      setRecipient(data);
    } catch (err) {
      router.push("/guardian/recipients");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecipient();
  }, [params.id]);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteRecipient(params.id as string);
      router.push("/guardian/recipients");
    } catch (err) {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-48 w-full rounded-3xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Skeleton className="h-96 lg:col-span-2 rounded-3xl" />
          <Skeleton className="h-96 rounded-3xl" />
        </div>
      </div>
    );
  }

  if (!recipient) return null;

  const age = recipient.dateOfBirth ? differenceInYears(new Date(), new Date(recipient.dateOfBirth)) : null;

  return (
    <div className="max-w-6xl mx-auto pb-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      {/* Header Navigation */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <Button variant="ghost" onClick={() => router.push("/guardian/recipients")} className="h-10 rounded-full px-4 gap-2 text-slate-500 hover:text-primary transition-all">
          <ChevronLeft className="w-5 h-5" />
          Back to Recipients
        </Button>
        <div className="flex gap-3 w-full sm:w-auto">
          <Button variant="outline" className="flex-1 sm:flex-initial rounded-xl h-10 gap-2 border-slate-200 font-bold hover:bg-slate-50 transition-all">
            <Pencil className="w-4 h-4" />
            Edit Profile
          </Button>
          <Dialog>
            <DialogTrigger 
              render={
                <Button variant="outline" className="flex-1 sm:flex-initial rounded-xl h-10 gap-2 text-red-500 border-red-100 bg-red-50 hover:bg-red-100 transition-all font-bold">
                  <Trash2 className="w-4 h-4" />
                  Delete
                </Button>
              }
            />
            <DialogContent className="rounded-3xl p-8 max-w-sm">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold text-slate-900 mb-2">Are you sure?</DialogTitle>
                <DialogDescription className="text-slate-500 text-sm leading-relaxed">
                  This will permanently delete {recipient.name}'s profile and all associated data, including care plans and team settings.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter className="gap-3 mt-4">
                <Button variant="ghost" className="rounded-xl h-11 font-bold text-slate-400" onClick={() => {}}>Cancel</Button>
                <Button variant="destructive" className="rounded-xl h-11 font-bold bg-red-500 hover:bg-red-600 shadow-lg shadow-red-200" onClick={handleDelete} disabled={isDeleting}>
                  {isDeleting ? "Deleting..." : "Delete Profile"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Profile Hero */}
      <Card className="p-8 border-none bg-white shadow-2xl shadow-slate-200/40 rounded-3xl mb-8 relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-2 h-full bg-[#F59E0B]" />
        <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
          <Avatar className="w-24 h-24 border-4 border-white shadow-xl ring-1 ring-slate-100 scale-110">
            <AvatarFallback className="bg-amber-100 text-[#F59E0B] text-3xl font-bold">{recipient.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="flex-1 flex flex-col md:flex-row justify-between w-full text-center md:text-left gap-4">
            <div>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-2">
                <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">{recipient.name}</h1>
                {age !== null && (
                  <Badge variant="secondary" className="bg-amber-100 text-[#F59E0B] font-bold py-1 px-3">
                    {age} years old
                  </Badge>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-slate-500 text-sm font-medium">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#F59E0B]/60" />
                  Born {formatDate(new Date(recipient.dateOfBirth!))}
                </div>
                {recipient.address && (
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#F59E0B]/60" />
                    {recipient.address}
                  </div>
                )}
                {recipient.email && (
                  <div className="flex items-center gap-1.5 underline underline-offset-4 decoration-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Verified User
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2 justify-center md:justify-end content-start">
              {recipient.healthConditions.map(c => (
                <Badge key={c} variant="outline" className="bg-amber-50/50 border-amber-100 text-[#F59E0B]/80 font-bold px-3 py-1 text-[10px] uppercase tracking-wide">
                  {c}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Detailed Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Coordination & Plans */}
        <div className="lg:col-span-2 space-y-8">
          {/* Care Team */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-500" />
                Care Team
              </h3>
              <Button variant="ghost" size="sm" className="font-bold text-emerald-600 hover:bg-emerald-50 h-8 rounded-lg text-xs gap-1">
                Manage Team <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {recipient.careTeams?.length ? recipient.careTeams.map((member: any) => (
                <div key={member.id} className="flex items-center p-4 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md transition-shadow group cursor-pointer">
                  <Avatar className="w-10 h-10 mr-3 border-2 border-slate-50 group-hover:border-emerald-100 transition-colors">
                    <AvatarImage src={member.caregiver.image} />
                    <AvatarFallback className="bg-emerald-100 text-emerald-600 text-xs font-bold uppercase">{member.caregiver.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-bold text-slate-800 group-hover:text-emerald-600 transition-colors truncate">{member.caregiver.name}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Assigned Caregiver</p>
                  </div>
                  <MoreVertical className="w-4 h-4 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              )) : (
                <div className="col-span-full py-8 text-center bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                  <p className="text-sm text-slate-400 font-medium italic">No caregivers assigned yet</p>
                </div>
              )}
            </div>
          </section>

          {/* Activity / Notes */}
          <section className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#1B4FD8]" />
              Recent Care Notes
            </h3>
            <div className="space-y-3">
              {[1, 2].map(i => (
                <Card key={i} className="p-4 border-slate-100 rounded-2xl hover:border-blue-100 transition-colors cursor-pointer group shadow-sm bg-white">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Avatar className="w-6 h-6 ring-2 ring-white shadow-sm">
                        <AvatarFallback className="bg-slate-100 text-slate-500 text-[10px] font-bold">CA</AvatarFallback>
                      </Avatar>
                      <span className="text-xs font-bold text-slate-700">Crystal Allen · <span className="text-slate-400 font-medium">Aug {24-i}, 2024</span></span>
                    </div>
                    <Badge variant={"ghost"} className="h-5 text-[9px] uppercase tracking-widest font-bold text-slate-400">Stable</Badge>
                  </div>
                  <p className="text-sm text-slate-500 leading-relaxed line-clamp-2">
                    Patient was well-rested today. Completed morning routine with minor assistance. Appetite remains strong. 
                  </p>
                </Card>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Appointments & Stats */}
        <div className="space-y-8">
          {/* Appointments */}
          <section className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 uppercase tracking-tight text-sm">
              <Clock className="w-4 h-4 text-amber-500" />
              Next Appointments
            </h3>
            <div className="space-y-3">
              {recipient.appointments?.length ? recipient.appointments.map((apt: any) => (
                <div key={apt.id} className="flex gap-4 p-4 bg-white border border-slate-100 rounded-2xl shadow-sm">
                  <div className="flex-shrink-0 flex flex-col items-center justify-center w-12 h-12 bg-amber-50 rounded-xl border border-amber-100">
                    <span className="text-[10px] font-bold text-amber-600 uppercase">Aug</span>
                    <span className="text-xl font-extrabold text-amber-700 leading-none">28</span>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">Check-up Session</p>
                    <p className="text-[11px] text-slate-400 font-medium">10:00 AM · with Dr. Smith</p>
                  </div>
                </div>
              )) : (
                <div className="p-8 text-center bg-amber-50/20 rounded-3xl border border-dashed border-amber-100">
                  <p className="text-xs text-amber-600/60 font-bold mb-2">No upcoming visits</p>
                  <Button variant="ghost" className="h-7 text-[10px] text-amber-700 font-bold hover:bg-amber-50 px-2 uppercase tracking-wide">Schedule Session</Button>
                </div>
              )}
            </div>
          </section>

          {/* Care Progress / Stats */}
          <Card className="p-6 bg-gradient-to-br from-[#1B4FD8] to-[#1B4FD8]/80 text-white rounded-3xl shadow-xl shadow-blue-500/20 border-none">
            <h4 className="text-sm font-bold uppercase tracking-widest opacity-80 mb-6">Care Overview</h4>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1">
                <p className="text-2xl font-black">12</p>
                <p className="text-[9px] font-bold uppercase opacity-60">Tasks Today</p>
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-black">88%</p>
                <p className="text-[9px] font-bold uppercase opacity-60">Compliance</p>
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-black">3</p>
                <p className="text-[9px] font-bold uppercase opacity-60">Care Plans</p>
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-black">2</p>
                <p className="text-[9px] font-bold uppercase opacity-60">Active Team</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
