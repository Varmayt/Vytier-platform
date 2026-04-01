"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  Plus, 
  Trash2, 
  ChevronLeft, 
  Mail, 
  UserPlus, 
  Send, 
  RefreshCcw, 
  X, 
  Clock, 
  ShieldCheck, 
  Heart, 
  ChevronRight,
  MoreVertical,
  AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Caregiver {
  id: string;
  name: string;
  image?: string;
  caregiverProfile: {
    skills: string[];
    yearsExperience: number;
    ratePerHour: number;
  };
}

interface Invitation {
  id: string;
  recipientEmail: string;
  type: "CAREGIVER_INVITE" | "RECIPIENT_INVITE";
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  createdAt: string;
  expiresAt: string;
  metadata: any;
}

export default function CareTeamPage() {
  const params = useParams();
  const router = useRouter();
  const [recipient, setRecipient] = useState<any>(null);
  const [caregivers, setCaregivers] = useState<Caregiver[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);

  // Dialog State
  const [inviteEmail, setInviteEmail] = useState("");
  const [isInviting, setIsInviting] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);

  // Delete State
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState<Caregiver | null>(null);

  const fetchData = async () => {
    try {
      const [resRec, resInv] = await Promise.all([
        fetch(`/api/recipients/${params.id}`),
        fetch(`/api/invitations`),
      ]);

      if (resRec.ok) {
        const data = await resRec.json();
        setRecipient(data);
        // Extracts caregivers from the recipient.careTeams inclusion
        setCaregivers(data.careTeams?.map((ct: any) => ct.caregiver) || []);
      }

      if (resInv.ok) {
        const data = await resInv.json();
        // Filter caregiver invitations for this recipient
        setInvitations(data.filter((inv: any) => 
          inv.type === "CAREGIVER_INVITE" && 
          inv.metadata.recipientId === params.id &&
          inv.status === "PENDING"
        ));
      }
    } catch (e) {
      toast.error("Failed to load care team");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [params.id]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail) return;

    setIsInviting(true);
    try {
      const res = await fetch("/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientEmail: inviteEmail,
          type: "CAREGIVER_INVITE",
          metadata: {
            recipientId: params.id,
            recipientName: recipient?.name,
            guardianName: "Your Guardian", // Will be filled by API anyway
          }
        }),
      });

      if (res.ok) {
        toast.success("Invitation sent successfully");
        setInviteEmail("");
        setIsAddOpen(false);
        fetchData();
      } else {
        const err = await res.json();
        toast.error(err.error || "Failed to send invitation");
      }
    } catch (err) {
      toast.error("Internal server error");
    } finally {
      setIsInviting(false);
    }
  };

  const handleCancelInvite = async (id: string) => {
    try {
      const res = await fetch(`/api/invitations/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Invitation cancelled");
        setInvitations(invitations.filter(i => i.id !== id));
      }
    } catch (err) {
      toast.error("Action failed");
    }
  };

  const handleResendInvite = async (inv: Invitation) => {
    try {
      // Logic from CP8: Cancel old, create new
      await fetch(`/api/invitations/${inv.id}`, { method: "DELETE" });
      const res = await fetch("/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientEmail: inv.recipientEmail,
          type: "CAREGIVER_INVITE",
          metadata: inv.metadata
        }),
      });
      if (res.ok) {
        toast.success("Invitation resent");
        fetchData();
      }
    } catch (err) {
      toast.error("Resend failed");
    }
  };

  const handleRemoveCaregiver = async () => {
    if (!memberToDelete) return;

    try {
      const res = await fetch(`/api/care-team?recipientId=${params.id}&caregiverId=${memberToDelete.id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        toast.success("Caregiver removed from team");
        setCaregivers(caregivers.filter(c => c.id !== memberToDelete.id));
        setIsConfirmOpen(false);
      }
    } catch (err) {
      toast.error("Failed to remove member");
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map(i => <Skeleton key={i} className="h-64 h-full rounded-3xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full shadow-sm bg-white border border-slate-100">
            <ChevronLeft className="w-5 h-5 text-slate-500" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Care Team</h1>
            <p className="text-sm text-slate-500">Coordinating care for {recipient?.name}</p>
          </div>
        </div>

        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger
            render={
              <Button className="bg-[#10B981] hover:bg-[#10B981]/90 rounded-2xl h-11 px-6 font-bold gap-2 shadow-lg shadow-emerald-500/20">
                <Plus className="w-5 h-5" />
                Add Caregiver
              </Button>
            }
          />
          <DialogContent className="rounded-[2.5rem] p-10 max-w-lg border-none shadow-2xl">
            <DialogHeader className="mb-6">
              <DialogTitle className="text-2xl font-black text-slate-900 leading-none">Expand Team</DialogTitle>
              <DialogDescription className="text-slate-500 mt-2">
                Invite professional caregivers to join your recipient's care circle. They will receive an invitation link via email.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleInvite} className="space-y-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Caregiver's Email Address</Label>
                <div className="flex gap-2">
                  <Input 
                    value={inviteEmail} 
                    onChange={e => setInviteEmail(e.target.value)} 
                    type="email" 
                    placeholder="caregiver@vytier.com" 
                    className="h-12 rounded-xl bg-slate-50 border-slate-200" 
                  />
                  <Button type="submit" disabled={isInviting} className="h-12 w-12 rounded-xl p-0 bg-[#10B981] hover:bg-[#10B981]/90 shadow-lg shadow-emerald-500/20">
                    <Send className="w-5 h-5" />
                  </Button>
                </div>
              </div>

              {invitations.length > 0 && (
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pending Invitations</h4>
                  <div className="space-y-2 max-h-[160px] overflow-y-auto pr-2 custom-scrollbar">
                    {invitations.map(inv => (
                      <div key={inv.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 group">
                        <div className="overflow-hidden">
                          <p className="text-[11px] font-bold text-slate-700 truncate">{inv.recipientEmail}</p>
                          <Badge className="bg-amber-100 text-[#F59E0B] text-[9px] font-bold py-0 h-4 mt-1 border-none hover:bg-amber-100">
                            PENDING
                          </Badge>
                        </div>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button 
                            type="button" 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleResendInvite(inv)}
                            className="h-7 w-7 text-[#10B981] hover:bg-emerald-50 rounded-lg"
                          >
                            <RefreshCcw className="w-3.5 h-3.5" />
                          </Button>
                          <Button 
                            type="button" 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleCancelInvite(inv.id)}
                            className="h-7 w-7 text-red-500 hover:bg-red-50 rounded-lg"
                          >
                            <X className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {caregivers.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-[3rem] border border-slate-100 shadow-sm animate-in zoom-in-95 duration-700">
          <div className="bg-emerald-50 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6 ring-8 ring-emerald-50/30">
            <Heart className="w-10 h-10 text-[#10B981]" />
          </div>
          <h3 className="text-2xl font-bold text-slate-800 mb-2">Build a Circle of Care</h3>
          <p className="text-slate-500 max-w-sm mx-auto mb-8 font-medium">
            Invite professional caregivers to manage medications, monitor progress, and provide support for {recipient?.name}.
          </p>
          <Button onClick={() => setIsAddOpen(true)} variant="outline" className="rounded-xl h-12 px-6 font-bold border-emerald-100 text-[#10B981] hover:bg-emerald-50">
            Send First Invitation
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {caregivers.map((cg) => (
            <Card key={cg.id} className="group overflow-hidden rounded-[2.5rem] border-slate-100 hover:border-emerald-200 transition-all duration-500 hover:shadow-2xl hover:shadow-emerald-500/10 bg-white">
              <div className="p-8">
                <div className="flex justify-between items-start mb-8">
                  <div className="relative">
                    <Avatar className="w-16 h-16 border-4 border-emerald-50 ring-1 ring-emerald-100 shadow-sm scale-110 transition-transform group-hover:scale-100 duration-500">
                      <AvatarImage src={cg.image} />
                      <AvatarFallback className="bg-emerald-100 text-[#10B981] text-xl font-black uppercase">
                        {cg.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-1 -right-1 bg-emerald-500 rounded-full p-1 border-2 border-white shadow-lg">
                      <ShieldCheck className="w-3 h-3 text-white" />
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="text-slate-300 hover:text-slate-500 h-8 w-8 rounded-full">
                    <MoreVertical className="w-5 h-5" />
                  </Button>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-1 group-hover:text-[#10B981] transition-colors">{cg.name}</h3>
                  <div className="flex items-center gap-2 mb-4">
                    <Badge variant="outline" className="bg-emerald-50/50 border-emerald-100 text-[#10B981] text-[10px] font-bold uppercase tracking-wide px-2 py-0">
                      Caregiver
                    </Badge>
                    <span className="text-[10px] font-bold text-slate-300 tracking-tighter uppercase">Verified Experience</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-50">
                    <div className="space-y-0.5">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Experience</p>
                      <p className="text-sm font-bold text-slate-700">{cg.caregiverProfile?.yearsExperience}+ Years</p>
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Pricing</p>
                      <p className="text-sm font-bold text-[#10B981]">${cg.caregiverProfile?.ratePerHour}/hr</p>
                    </div>
                  </div>

                  <div className="mt-8 flex gap-3 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-500">
                    <Button 
                      variant="outline" 
                      className="flex-1 rounded-xl h-10 text-[11px] font-bold border-red-50 text-red-400 hover:red-500 hover:bg-red-50 hover:border-red-100"
                      onClick={() => { setMemberToDelete(cg); setIsConfirmOpen(true); }}
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-2" />
                      Remove
                    </Button>
                    <Button variant="outline" className="flex-1 rounded-xl h-10 text-[11px] font-bold border-slate-100 text-slate-500 hover:bg-slate-50">
                      Message
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Rejection/Removal Confirmation */}
      <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <DialogContent className="rounded-[2.5rem] p-8 max-w-sm border-none shadow-2xl">
          <DialogHeader>
            <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 scale-110">
              <AlertCircle className="w-8 h-8 text-red-500" />
            </div>
            <DialogTitle className="text-xl font-bold text-slate-900 text-center">Remove from team?</DialogTitle>
            <DialogDescription className="text-slate-500 text-center text-sm leading-relaxed mt-2">
              Are you sure you want to remove <strong>{memberToDelete?.name}</strong>? They will no longer have access to {recipient?.name}'s care plans or medical history.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button variant="ghost" onClick={() => setIsConfirmOpen(false)} className="rounded-xl h-12 font-bold text-slate-400 flex-1">Cancel</Button>
            <Button variant="destructive" onClick={handleRemoveCaregiver} className="bg-red-500 hover:bg-red-600 rounded-xl h-12 font-bold shadow-lg shadow-red-200 flex-1">
              Confirm Removal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
