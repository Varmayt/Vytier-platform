"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  Plus, 
  Trash2, 
  Pencil, 
  ChevronLeft, 
  ClipboardList, 
  ChevronDown, 
  ChevronUp, 
  X, 
  CheckCircle2, 
  Clock, 
  Activity,
  AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetTrigger,
  SheetDescription,
  SheetFooter
} from "@/components/ui/sheet";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Task {
  id?: string;
  description: string;
  frequency: "Daily" | "Weekly" | "Monthly" | "As Needed";
  isCompleted?: boolean;
}

interface CarePlan {
  id: string;
  goal: string;
  tasks: Task[];
  createdAt: string;
}

const FREQUENCY_OPTIONS = ["Daily", "Weekly", "Monthly", "As Needed"];

export default function CarePlanPage() {
  const params = useParams();
  const router = useRouter();
  const [recipient, setRecipient] = useState<any>(null);
  const [plans, setPlans] = useState<CarePlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedPlan, setExpandedPlan] = useState<string | null>(null);

  // Sheet State (Create/Edit)
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [goal, setGoal] = useState("");
  const [tasks, setTasks] = useState<Task[]>([{ description: "", frequency: "Daily" }]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete State
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [planToDeleteId, setPlanToDeleteId] = useState<string | null>(null);

  const fetchRecipient = async () => {
    try {
      const res = await fetch(`/api/recipients/${params.id}`);
      if (res.ok) {
        const data = await res.json();
        setRecipient(data);
      }
    } catch (e) {}
  };

  const fetchPlans = async () => {
    try {
      const res = await fetch(`/api/care-plans?recipientId=${params.id}`);
      if (res.ok) {
        const data = await res.json();
        setPlans(data);
        if (data.length > 0 && !expandedPlan) setExpandedPlan(data[0].id);
      }
    } catch (e) {
      toast.error("Failed to load care plans");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecipient();
    fetchPlans();
  }, [params.id]);

  const handleAddTaskRow = () => {
    setTasks([...tasks, { description: "", frequency: "Daily" }]);
  };

  const handleRemoveTaskRow = (index: number) => {
    setTasks(tasks.filter((_, i) => i !== index));
  };

  const handleTaskChange = (index: number, field: keyof Task, value: any) => {
    const updatedTasks = [...tasks];
    updatedTasks[index] = { ...updatedTasks[index], [field]: value };
    setTasks(updatedTasks);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal || tasks.some(t => !t.description)) {
      toast.error("Please fill in the goal and all task descriptions");
      return;
    }

    setIsSubmitting(true);
    try {
      const endpoint = isEditing ? `/api/care-plans/${selectedPlanId}` : "/api/care-plans";
      const method = isEditing ? "PUT" : "POST";
      
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipientId: params.id, goal, tasks }),
      });

      if (res.ok) {
        toast.success(isEditing ? "Care plan updated" : "Care plan created");
        fetchPlans();
        handleCloseSheet();
      } else {
        toast.error("Failed to save care plan");
      }
    } catch (err) {
      toast.error("An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenEdit = (plan: CarePlan) => {
    setIsEditing(true);
    setSelectedPlanId(plan.id);
    setGoal(plan.goal);
    setTasks(plan.tasks.map(t => ({ id: t.id, description: t.description, frequency: t.frequency, isCompleted: t.isCompleted })));
    setIsOpen(true);
  };

  const handleCloseSheet = () => {
    setIsOpen(false);
    setIsEditing(false);
    setSelectedPlanId(null);
    setGoal("");
    setTasks([{ description: "", frequency: "Daily" }]);
  };

  const handleDelete = async () => {
    if (!planToDeleteId) return;
    try {
      const res = await fetch(`/api/care-plans/${planToDeleteId}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Care plan deleted");
        setPlans(plans.filter(p => p.id !== planToDeleteId));
        setIsDeleteDialogOpen(false);
      }
    } catch (err) {
      toast.error("Failed to delete");
    }
  };

  const getFrequencyColor = (freq: string) => {
    switch (freq) {
      case "Daily": return "bg-blue-50 text-blue-600 border-blue-100";
      case "Weekly": return "bg-emerald-50 text-emerald-600 border-emerald-100";
      case "Monthly": return "bg-amber-50 text-amber-600 border-amber-100";
      default: return "bg-slate-50 text-slate-600 border-slate-100";
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-20 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full shadow-sm bg-white border border-slate-100">
            <ChevronLeft className="w-5 h-5 text-slate-500" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Care Plans</h1>
            <p className="text-sm text-slate-500">Coordinated objectives for {recipient?.name}</p>
          </div>
        </div>
        
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger
            render={
              <Button className="bg-[#1B4FD8] hover:bg-[#1B4FD8]/90 rounded-xl font-bold h-11 gap-2 shadow-lg shadow-blue-500/20">
                <Plus className="w-5 h-5" />
                Create New Plan
              </Button>
            }
          />
          <SheetContent className="sm:max-w-md w-full overflow-y-auto rounded-l-3xl p-8">
            <SheetHeader className="mb-8">
              <SheetTitle className="text-2xl font-extrabold text-slate-900">
                {isEditing ? "Edit Care Plan" : "Create Care Plan"}
              </SheetTitle>
              <SheetDescription className="text-slate-500">
                Define a health goal and the tasks required to achieve it.
              </SheetDescription>
            </SheetHeader>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="space-y-3">
                <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Primary Health Goal *</Label>
                <Textarea 
                  value={goal} 
                  onChange={e => setGoal(e.target.value)}
                  placeholder="e.g., Improve mobility and daily independence" 
                  className="min-h-[100px] rounded-2xl border-slate-200 focus:ring-primary/20 resize-none"
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between px-1">
                  <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tasks & Frequency *</Label>
                  <Button type="button" variant="ghost" onClick={handleAddTaskRow} className="h-7 text-xs font-bold text-primary hover:bg-primary/5 rounded-lg px-2">
                    + Add Task
                  </Button>
                </div>
                
                <div className="space-y-4">
                  {tasks.map((task, index) => (
                    <div key={index} className="flex flex-col gap-3 p-4 bg-slate-50/50 rounded-2xl border border-slate-100 group">
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider bg-white border border-slate-100 px-2 py-0.5 rounded-full">Task {index + 1}</span>
                        {tasks.length > 1 && (
                          <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveTaskRow(index)} className="h-6 w-6 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-full">
                            <X className="w-3.5 h-3.5" />
                          </Button>
                        )}
                      </div>
                      <Input 
                        value={task.description} 
                        onChange={e => handleTaskChange(index, "description", e.target.value)}
                        placeholder="Task description..." 
                        className="h-10 rounded-xl bg-white"
                      />
                      <Select 
                        value={task.frequency} 
                        onValueChange={val => handleTaskChange(index, "frequency", val)}
                      >
                        <SelectTrigger className="h-10 rounded-xl bg-white">
                          <SelectValue placeholder="Frequency" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl shadow-xl">
                          {FREQUENCY_OPTIONS.map(opt => (
                            <SelectItem key={opt} value={opt} className="rounded-lg text-sm font-medium">{opt}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  ))}
                </div>
              </div>

              <SheetFooter className="mt-8 pt-6 border-t border-slate-100 flex flex-col gap-3 sm:flex-row">
                <Button type="button" variant="ghost" onClick={handleCloseSheet} className="rounded-2xl h-12 font-bold text-slate-500">Cancel</Button>
                <Button type="submit" disabled={isSubmitting} className="flex-1 bg-[#1B4FD8] hover:bg-[#1B4FD8]/90 h-12 rounded-2xl font-bold shadow-lg shadow-blue-500/20">
                  {isSubmitting ? "Saving..." : isEditing ? "Save Changes" : "Create Plan"}
                </Button>
              </SheetFooter>
            </form>
          </SheetContent>
        </Sheet>
      </div>

      <div className="space-y-4">
        {plans.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm">
            <div className="bg-amber-50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-6">
              <ClipboardList className="w-8 h-8 text-[#F59E0B]" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">No care plans yet</h3>
            <p className="text-slate-500 text-sm max-w-sm mx-auto mb-8">
              Create a care plan to help caregivers understand the specific needs and goals for {recipient?.name}.
            </p>
          </div>
        ) : (
          plans.map((plan) => (
            <Card key={plan.id} className={cn("overflow-hidden rounded-3xl border-slate-200 transition-all duration-300", expandedPlan === plan.id ? "shadow-xl ring-1 ring-primary/10" : "hover:shadow-md")}>
              {/* Accordion Trigger */}
              <div 
                className={cn("p-6 flex items-center justify-between cursor-pointer group", expandedPlan === plan.id ? "bg-primary/[0.02]" : "bg-white")}
                onClick={() => setExpandedPlan(expandedPlan === plan.id ? null : plan.id)}
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className={cn("p-3 rounded-2xl transition-colors", expandedPlan === plan.id ? "bg-primary text-white" : "bg-slate-50 text-slate-400 group-hover:bg-primary/10 group-hover:text-primary")}>
                    <Activity className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 group-hover:text-primary transition-colors">{plan.goal}</h3>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{plan.tasks.length} Tasks</span>
                      <span className="text-[10px] text-slate-300">•</span>
                      <span className="text-[10px] text-slate-400 font-medium">Created {new Date(plan.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  <Button variant="ghost" size="icon" onClick={() => handleOpenEdit(plan)} className="h-9 w-9 text-slate-400 hover:text-[#1B4FD8] hover:bg-blue-50 rounded-xl">
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => { setPlanToDeleteId(plan.id); setIsDeleteDialogOpen(true); }} className="h-9 w-9 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  <div className="mx-2 w-px h-4 bg-slate-100" />
                  {expandedPlan === plan.id ? <ChevronUp className="w-5 h-5 text-slate-300" /> : <ChevronDown className="w-5 h-5 text-slate-300 group-hover:text-primary" />}
                </div>
              </div>

              {/* Accordion Content */}
              {expandedPlan === plan.id && (
                <div className="px-6 pb-6 pt-2 animate-in slide-in-from-top-2 duration-300">
                  <div className="space-y-3">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2 mb-4">Plan Objectives</p>
                    {plan.tasks.map((task, i) => (
                      <div key={i} className="flex items-start gap-4 p-4 bg-slate-50/50 border border-slate-100 rounded-2xl group/task">
                        <Checkbox checked={task.isCompleted} disabled className="mt-0.5 border-slate-300 data-[state=checked]:bg-primary data-[state=checked]:border-primary" />
                        <div className="flex-1">
                          <p className={cn("text-sm font-medium text-slate-700", task.isCompleted && "line-through text-slate-400")}>{task.description}</p>
                        </div>
                        <Badge variant="outline" className={cn("text-[10px] font-bold rounded-lg px-2 py-0.5 border h-fit", getFrequencyColor(task.frequency))}>
                          {task.frequency}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          ))
        )}
      </div>

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="rounded-[2rem] p-8 max-w-sm">
          <DialogHeader>
            <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mb-4">
              <AlertCircle className="w-6 h-6 text-red-500" />
            </div>
            <DialogTitle className="text-xl font-bold text-slate-900">Delete care plan?</DialogTitle>
            <DialogDescription className="text-slate-500 text-sm leading-relaxed">
              This will remove the plan and all included tasks. Caregivers will no longer see these objectives during appointments.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button variant="ghost" onClick={() => setIsDeleteDialogOpen(false)} className="rounded-xl h-12 font-bold text-slate-400">Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} className="flex-1 bg-red-500 hover:bg-red-600 rounded-xl h-12 font-bold shadow-lg shadow-red-100">
              Delete Plan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
