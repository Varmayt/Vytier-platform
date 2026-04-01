"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { useState } from "react";
import { X, Plus, UserCircle } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn, formatDate } from "@/lib/utils";
import { CalendarIcon } from "lucide-react";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  dateOfBirth: z.date({ required_error: "DOB is required" }).max(new Date(), "DOB must be in the past"),
  address: z.string().min(5, "Enter a valid address"),
  healthConditions: z.array(z.string()).min(1, "Enter at least one health condition"),
});

type RecipientFormData = z.infer<typeof schema>;

export default function RecipientOnboarding() {
  const { toast } = useToast();
  const router = useRouter();
  const [conditionInput, setConditionInput] = useState("");
  
  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<RecipientFormData>({
    resolver: zodResolver(schema),
    defaultValues: { healthConditions: [] },
  });

  const dob = watch("dateOfBirth");
  const healthConditions = watch("healthConditions");

  const addCondition = () => {
    if (!conditionInput.trim()) return;
    if (healthConditions.includes(conditionInput.trim())) return;
    setValue("healthConditions", [...healthConditions, conditionInput.trim()], { shouldValidate: true });
    setConditionInput("");
  };

  const removeCondition = (condition: string) => {
    setValue("healthConditions", healthConditions.filter(c => c !== condition), { shouldValidate: true });
  };

  const onSubmit = async (data: RecipientFormData) => {
    const res = await fetch("/api/onboarding/recipient", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, dateOfBirth: data.dateOfBirth.toISOString() }),
    });

    if (!res.ok) {
      const errorData = await res.json();
      toast({ title: "Error", description: errorData.error || "Failed to save profile", variant: "destructive" });
      return;
    }

    sessionStorage.removeItem("vytier_role");
    router.push("/recipient/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-lg p-8 rounded-2xl shadow-sm border border-slate-200 bg-white">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-amber-100 rounded-2xl">
            <UserCircle className="w-8 h-8 text-[#F59E0B]" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-dark">Recipient Profile</h2>
            <p className="text-slate-500 text-sm">Personalize your care experience</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-1">
            <Label>Full Name</Label>
            <Input {...register("name")} placeholder="Jane Doe" className="h-11" />
            {errors.name && <p className="text-red-500 text-xs">{errors.name.message}</p>}
          </div>

          <div className="space-y-1">
            <Label>Date of Birth</Label>
            <Popover>
              <PopoverTrigger className={cn("w-full flex items-center justify-start text-left font-normal h-11 px-3 border border-slate-200 rounded-md bg-white", !dob && "text-slate-400")}>
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dob ? formatDate(dob) : <span>Select a date</span>}
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={dob}
                  onSelect={(date) => setValue("dateOfBirth", date as Date, { shouldValidate: true })}
                  disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            {errors.dateOfBirth && <p className="text-red-500 text-xs">{errors.dateOfBirth.message}</p>}
          </div>

          <div className="space-y-1">
            <Label>Current Home Address</Label>
            <Input {...register("address")} placeholder="123 Care Street, City, ST" className="h-11" />
            {errors.address && <p className="text-red-500 text-xs">{errors.address.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>Health Conditions</Label>
            <div className="flex gap-2">
              <Input
                value={conditionInput}
                onChange={(e) => setConditionInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCondition())}
                placeholder="e.g. Diabetes, Hypertension"
                className="h-11"
              />
              <Button type="button" onClick={addCondition} variant="secondary" className="px-4 h-11 bg-amber-50 hover:bg-amber-100 text-[#F59E0B]">
                <Plus className="w-5 h-5" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {healthConditions.map((condition) => (
                <span key={condition} className="bg-amber-50 text-[#F59E0B] border border-amber-100 px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-2 group hover:bg-amber-100 transition-colors">
                  {condition}
                  <button type="button" onClick={() => removeCondition(condition)} className="text-[#F59E0B] hover:text-red-500 opacity-60 hover:opacity-100">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
            {errors.healthConditions && <p className="text-red-500 text-xs">{errors.healthConditions.message}</p>}
          </div>

          <Button type="submit" className="w-full mt-4 bg-[#F59E0B] hover:bg-[#F59E0B]/90 h-12 text-lg font-bold shadow-lg shadow-amber-200" disabled={isSubmitting}>
            {isSubmitting ? "Saving Profile..." : "Go to Dashboard"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
