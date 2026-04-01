"use client";
import { useState, useEffect } from "react";
import { 
  UserPlus, 
  Trash2, 
  Pencil, 
  Phone, 
  Heart, 
  ChevronLeft,
  AlertCircle,
  Plus,
  ShieldAlert,
  Save,
  X,
  Stethoscope,
  Users
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type EmergencyContact = {
  id: string;
  name: string;
  phone: string;
  relation: string;
};

export default function EmergencyContactsPage() {
  const router = useRouter();
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<EmergencyContact | null>(null);
  
  // Form State
  const [formData, setFormData] = useState({ name: "", phone: "", relation: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const res = await fetch("/api/emergency-contacts");
      if (res.ok) setContacts(await res.json());
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    if (contacts.length >= 5) {
      toast.error("Emergency registry limited to 5 coordination contacts.");
      return;
    }
    setEditingContact(null);
    setFormData({ name: "", phone: "", relation: "" });
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (contact: EmergencyContact) => {
    setEditingContact(contact);
    setFormData({ name: contact.name, phone: contact.phone, relation: contact.relation });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.phone.length < 10) {
      toast.error("Phone coordination signal must be at least 10 digits.");
      return;
    }
    setIsSubmitting(true);
    try {
      const method = editingContact ? "PUT" : "POST";
      const res = await fetch("/api/emergency-contacts", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingContact ? { ...formData, id: editingContact.id } : formData),
      });
      if (res.ok) {
        toast.success(editingContact ? "Escalation contact updated" : "Emergency contact verified");
        setIsDialogOpen(false);
        fetchContacts();
      }
    } catch (error) {
      toast.error("Operational failure in registry update.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/emergency-contacts?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Contact removed from registry");
        fetchContacts();
      }
    } catch (e) {
      toast.error("Failed to remove escalation signal.");
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-10 p-4">
        <Skeleton className="h-10 w-48" />
        <div className="space-y-4">
           {[1,2,3].map(i => <Skeleton key={i} className="h-28 rounded-3xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-700 p-4 pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => router.push("/settings")} className="h-14 w-14 rounded-[2rem] p-0 border border-slate-100 hover:bg-slate-50 transition-all group scale-90">
            <ChevronLeft className="w-6 h-6 text-slate-400 group-hover:text-rose-600 transition-colors" />
          </Button>
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight leading-none mb-1 flex items-center gap-3">
               Escalation Registry
            </h1>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">CRITICAL RESPONSE HUD</p>
          </div>
        </div>
        <Button onClick={handleOpenAdd} className="rounded-2xl h-14 px-8 bg-rose-600 hover:bg-rose-700 font-extrabold tracking-tight text-white shadow-xl shadow-rose-200 group transition-all active:scale-95">
           Add Responder <Plus className="w-5 h-5 ml-2 group-hover:rotate-90 transition-transform" />
        </Button>
      </div>

      {contacts.length >= 5 && (
        <div className="bg-rose-50 p-6 rounded-[2.5rem] border border-rose-100 flex gap-5 items-start animate-pulse">
           <AlertCircle className="w-6 h-6 text-rose-500 shrink-0" />
           <p className="text-xs text-rose-900/60 font-black italic leading-relaxed">
              MAXIMUM CAPACITY REACHED: Your escalation registry is capped at 5 coordinated responders for optimal response density. Remove an existing contact to add a new signal.
           </p>
        </div>
      )}

      {/* Contacts List */}
      <div className="grid grid-cols-1 gap-6">
        {contacts.length === 0 ? (
          <Card className="p-20 rounded-[3rem] border-slate-100 bg-white shadow-2xl shadow-slate-200/40 text-center flex flex-col items-center justify-center opacity-70 border-dashed">
             <div className="bg-slate-50 p-8 rounded-full mb-6">
                <ShieldAlert className="w-12 h-12 text-slate-200" />
             </div>
             <h3 className="text-xl font-black text-slate-400 mb-2">Registry Empty</h3>
             <p className="text-xs text-slate-300 font-bold uppercase tracking-widest">No coordinated responders verified.</p>
          </Card>
        ) : (
          contacts.map((contact) => (
            <Card key={contact.id} className="p-8 rounded-[3rem] border-slate-100 bg-white shadow-xl shadow-slate-200/20 flex flex-col sm:flex-row items-center justify-between gap-8 group hover:shadow-2xl transition-all duration-300 relative overflow-hidden">
               <div className="absolute top-0 left-0 w-2 h-full bg-rose-500" />
               <div className="flex items-center gap-8 flex-1">
                  <div className="bg-rose-50 p-6 rounded-[2rem] shadow-sm ring-1 ring-rose-100 group-hover:scale-110 transition-transform">
                     {contact.relation === "Doctor" ? <Stethoscope className="w-8 h-8 text-rose-500" /> : <Users className="w-8 h-8 text-rose-500" />}
                  </div>
                  <div>
                    <h4 className="text-xl font-black text-slate-900 tracking-tight leading-none mb-2 group-hover:text-rose-600 transition-colors uppercase">{contact.name}</h4>
                    <div className="flex flex-wrap items-center gap-4">
                       <span className="text-[10px] font-black text-slate-400 flex items-center gap-2 uppercase tracking-widest">
                          <Phone className="w-3.5 h-3.5 text-blue-500" /> {contact.phone}
                       </span>
                       <Badge variant="outline" className="bg-rose-50/50 border-rose-100 text-rose-600 font-black text-[9px] uppercase tracking-tighter px-3 h-5">
                          {contact.relation}
                       </Badge>
                    </div>
                  </div>
               </div>
               <div className="flex bg-slate-50 p-1.5 rounded-2xl gap-2 shadow-sm shrink-0">
                  <Button variant="ghost" size="icon" onClick={() => handleOpenEdit(contact)} className="rounded-xl h-12 w-12 text-slate-400 hover:text-blue-600 transition-colors">
                     <Pencil className="w-5 h-5" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(contact.id)} className="rounded-xl h-12 w-12 text-slate-400 hover:text-rose-600 transition-colors">
                     <Trash2 className="w-5 h-5" />
                  </Button>
               </div>
            </Card>
          ))
        )}
      </div>

      {/* Upsert Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="rounded-[3rem] p-10 max-w-xl border-none shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-10 animate-in fade-in zoom-in-95 duration-300">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black text-slate-900 leading-none flex items-center gap-3">
                 {editingContact ? <Pencil className="w-6 h-6 text-blue-500" /> : <UserPlus className="w-6 h-6 text-rose-500" />}
                 {editingContact ? "Edit Escalation Signal" : "Verify New Responder"}
              </DialogTitle>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-2">{editingContact ? "Update responder identification" : "Add emergency coordination node"}</p>
            </DialogHeader>

            <div className="space-y-6">
              <div className="space-y-3">
                 <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 ml-1">Full Identity</Label>
                 <Input 
                   value={formData.name} 
                   onChange={e => setFormData({...formData, name: e.target.value})}
                   className="h-16 rounded-2xl bg-slate-50 border-none px-6 font-black text-slate-900 shadow-sm"
                   placeholder="Ex. Sarah Connor"
                   required
                 />
              </div>
              <div className="grid grid-cols-2 gap-6">
                 <div className="space-y-3">
                    <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 ml-1">Escalation Phone</Label>
                    <Input 
                      value={formData.phone} 
                      onChange={e => setFormData({...formData, phone: e.target.value})}
                      className="h-16 rounded-2xl bg-slate-50 border-none px-6 font-black text-slate-900 shadow-sm"
                      placeholder="+1 (555) 000-0000"
                      required
                    />
                 </div>
                 <div className="space-y-3">
                    <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 ml-1">Responder Relation</Label>
                    <Select value={formData.relation} onValueChange={v => setFormData({...formData, relation: v})}>
                       <SelectTrigger className="h-16 rounded-2xl bg-slate-50 border-none px-6 font-black text-slate-900 shadow-sm">
                          <SelectValue placeholder="Coordination Type" />
                       </SelectTrigger>
                       <SelectContent className="rounded-2xl border-slate-100">
                          {["Spouse", "Parent", "Child", "Sibling", "Friend", "Doctor", "Other"].map(r => (
                            <SelectItem key={r} value={r}>{r}</SelectItem>
                          ))}
                       </SelectContent>
                    </Select>
                 </div>
              </div>
            </div>

            <DialogFooter className="gap-4">
              <Button type="button" variant="ghost" onClick={() => setIsDialogOpen(false)} className="rounded-2xl h-14 px-8 font-black text-slate-400 hover:bg-slate-50">Cancel</Button>
              <Button disabled={isSubmitting} className="rounded-2xl h-14 px-10 bg-slate-900 hover:bg-slate-800 text-white font-black shadow-xl group">
                 {isSubmitting ? "Verifying..." : editingContact ? "Verify Update" : "Log Responder"}
                 <Save className="w-5 h-5 ml-2 group-hover:rotate-12 transition-transform" />
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
