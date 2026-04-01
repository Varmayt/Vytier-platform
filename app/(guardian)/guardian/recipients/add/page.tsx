"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { Badge } from "@/components/ui/badge";
import { Plus, X, UserPlus, Mail, Send, ChevronLeft, CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn, formatDate } from "@/lib/utils";
import { useRecipients } from "@/hooks/useRecipients";

const HEALTH_SUGGESTIONS = [
  "Diabetes", "Hypertension", "Dementia", "Parkinson's", "COPD", 
  "Arthritis", "Depression", "Heart Disease", "Stroke"
];

export default function AddRecipientPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { createRecipient } = useRecipients();
  const [activeTab, setActiveTab] = useState("manual");

  // Form State
  const [name, setName] = useState("");
  const [dob, setDob] = useState<Date | undefined>(undefined);
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [conditionInput, setConditionInput] = useState("");
  const [healthConditions, setHealthConditions] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Invite State
  const [inviteEmail, setInviteEmail] = useState("");
  const [isInviting, setIsInviting] = useState(false);

  const addCondition = (condition: string) => {
    const trimmed = condition.trim();
    if (!trimmed || healthConditions.includes(trimmed)) return;
    setHealthConditions([...healthConditions, trimmed]);
    setConditionInput("");
  };

  const removeCondition = (condition: string) => {
    setHealthConditions(healthConditions.filter(c => c !== condition));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || healthConditions.length === 0) {
      toast({ title: "Error", description: "Name and at least one health condition are required", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      await createRecipient({
        name,
        email,
        dateOfBirth: dob?.toISOString(),
        healthConditions,
        address,
      });
      router.push("/guardian/recipients");
    } catch (err) {
      // Error handled by hook/toast
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInvite = async () => {
    if (!inviteEmail) return;
    setIsInviting(true);
    try {
      // Mock API call for now (CP6 task)
      const res = await fetch("/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: inviteEmail, type: "RECIPIENT_INVITE" }),
      });
      if (res.ok) {
        toast({ title: "Invite Sent", description: `We sent a join link to ${inviteEmail}` });
        setInviteEmail("");
      } else {
        toast({ title: "Error", description: "Could not send invite", variant: "destructive" });
      }
    } catch (err) {
      toast({ title: "Error", description: "Something went wrong", variant: "destructive" });
    } finally {
      setIsInviting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full h-10 w-10 border border-slate-100 shadow-sm bg-white hover:bg-slate-50 transition-all">
          <ChevronLeft className="w-5 h-5 text-slate-500" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Add New Recipient</h1>
          <p className="text-sm text-slate-500">Provide care for a loved one by adding them to your dashboard</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 p-1 bg-slate-100 rounded-2xl h-12 mb-8">
          <TabsTrigger value="manual" className="rounded-xl font-bold text-sm data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm transition-all h-10">
            <UserPlus className="w-4 h-4 mr-2" />
            Manual Entry
          </TabsTrigger>
          <TabsTrigger value="invite" className="rounded-xl font-bold text-sm data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm transition-all h-10">
            <Mail className="w-4 h-4 mr-2" />
            Email Invite
          </TabsTrigger>
        </TabsList>

        <TabsContent value="manual" className="animate-in fade-in slide-in-from-left-4 duration-500 mt-0">
          <Card className="p-8 border-slate-200 rounded-3xl shadow-xl shadow-slate-200/20 bg-white">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Full Name *</Label>
                  <Input value={name} onChange={e => setName(e.target.value)} placeholder="Jane Doe" className="h-11 rounded-xl" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Date of Birth</Label>
                  <Popover>
                    <PopoverTrigger className={cn("w-full flex items-center justify-start text-left font-normal h-11 px-3 border border-slate-200 rounded-xl bg-white transition-opacity", !dob && "text-slate-400")}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dob ? formatDate(dob) : <span>Select date</span>}
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={dob}
                        onSelect={setDob}
                        disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Email (Optional)</Label>
                <Input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="jane@example.com" className="h-11 rounded-xl" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Home Address</Label>
                <Input value={address} onChange={e => setAddress(e.target.value)} placeholder="Full street address, City, State" className="h-11 rounded-xl" />
              </div>

              <div className="space-y-4 pt-2">
                <Label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Health Conditions *</Label>
                <div className="flex gap-2">
                  <Input
                    value={conditionInput}
                    onChange={e => setConditionInput(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addCondition(conditionInput))}
                    placeholder="Type condition and press Enter"
                    className="h-11 rounded-xl"
                  />
                  <Button type="button" onClick={() => addCondition(conditionInput)} className="h-11 w-11 rounded-xl p-0 bg-amber-50 hover:bg-amber-100 text-[#F59E0B] border border-amber-100 transition-colors">
                    <Plus className="w-5 h-5" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {healthConditions.map(c => (
                    <Badge key={c} variant="outline" className="bg-amber-50 text-[#F59E0B] border-amber-100 rounded-full px-3 py-1.5 text-xs font-bold group hover:bg-amber-100 transition-colors">
                      {c}
                      <button type="button" onClick={() => removeCondition(c)} className="ml-2 opacity-50 hover:opacity-100 transition-opacity">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <div className="pt-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 pl-1">Popular Suggestions</p>
                  <div className="flex flex-wrap gap-2">
                    {HEALTH_SUGGESTIONS.filter(s => !healthConditions.includes(s)).map(s => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => addCondition(s)}
                        className="px-3 py-1.5 border border-slate-100 bg-slate-50 rounded-full text-[11px] font-medium text-slate-500 hover:border-primary hover:text-primary transition-all active:scale-95 duration-200"
                      >
                        + {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <Button type="submit" className="w-full bg-[#1B4FD8] hover:bg-[#1B4FD8]/90 h-12 rounded-2xl font-bold text-lg shadow-lg shadow-blue-500/20 mt-4 transition-all active:scale-[0.98] duration-200" disabled={isSubmitting}>
                {isSubmitting ? "Adding Profile..." : "Complete Profile"}
              </Button>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="invite" className="animate-in fade-in slide-in-from-right-4 duration-500 mt-0">
          <Card className="p-8 border-slate-200 rounded-3xl shadow-xl shadow-slate-200/20 bg-white">
            <div className="space-y-6">
              <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
                <h3 className="font-bold text-blue-900 text-sm mb-2 flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Invitation Logic
                </h3>
                <p className="text-blue-700 text-xs leading-relaxed">
                  Use this to invite recipients who can manage their own profiles (e.g., self-sufficient seniors or those with independent device access). They will receive an email with a link to join your care circle.
                </p>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Recipient's Email Address</Label>
                <div className="flex gap-2">
                  <Input value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} type="email" placeholder="jane@example.com" className="h-12 rounded-xl" />
                  <Button onClick={handleInvite} className="h-12 w-12 rounded-xl p-0 bg-[#1B4FD8] hover:bg-[#1B4FD8]/90 shadow-lg shadow-blue-100 transition-all active:scale-95" disabled={isInviting}>
                    <Send className="w-5 h-5 text-white" />
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
