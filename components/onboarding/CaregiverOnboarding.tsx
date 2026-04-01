"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/components/ui/use-toast";
import { Progress } from "@/components/ui/progress";
import { Upload, X, FileText, CheckCircle } from "lucide-react";

// Schemas for each step
const step1Schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Enter a valid phone number"),
  location: z.string().min(2, "Location is required"),
  ratePerHour: z.number().min(1, "Rate must be positive"),
  yearsExperience: z.number().min(0, "Years cannot be negative"),
});

const step2Schema = z.object({
  occupations: z.array(z.string()).min(1, "Select at least one occupation"),
});

const step3Schema = z.object({
  skills: z.array(z.string()).min(1, "Select at least one skill"),
});

const finalSchema = step1Schema.merge(step2Schema).merge(step3Schema).extend({
  certificates: z.array(z.string()),
});

type CaregiverFormData = z.infer<typeof finalSchema>;

const OCCUPATIONS = ["Nurse", "Home Aide", "Therapist", "Companion", "Nanny", "Other"];
const SKILLS = [
  "Medication Management",
  "Wound Care",
  "Mobility Assistance",
  "Meal Preparation",
  "Dementia Care",
  "Physical Therapy",
  "Bathing/Grooming",
];

export default function CaregiverOnboarding() {
  const [step, setStep] = useState(1);
  const [certificates, setCertificates] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<CaregiverFormData>({
    resolver: zodResolver(step === 1 ? step1Schema : step === 2 ? step2Schema : step3Schema),
    defaultValues: {
      occupations: [],
      skills: [],
      certificates: [],
    },
  });

  const selectedOccupations = watch("occupations");
  const selectedSkills = watch("skills");

  const handleNext = async () => {
    const isValid = await trigger();
    if (isValid) setStep((s) => s + 1);
  };

  const handleBack = () => setStep((s) => s - 1);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast({ title: "Error", description: "File size must be less than 10MB", variant: "destructive" });
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok) {
        setCertificates((prev) => [...prev, data.url]);
        toast({ title: "Success", description: "Certificate uploaded" });
      } else {
        toast({ title: "Error", description: data.error || "Upload failed", variant: "destructive" });
      }
    } catch (err) {
      toast({ title: "Error", description: "Upload error", variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  const onSubmit = async (data: CaregiverFormData) => {
    const finalData = { ...data, certificates };
    const res = await fetch("/api/onboarding/caregiver", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(finalData),
    });

    if (!res.ok) {
      toast({ title: "Error", description: "Failed to save profile", variant: "destructive" });
      return;
    }

    sessionStorage.removeItem("vytier_role");
    router.push("/caregiver/dashboard");
  };

  const progress = (step / 4) * 100;

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-xl p-8 rounded-2xl shadow-sm bg-white">
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase">Step {step} of 4</span>
            <span className="text-[#10B981] font-bold text-lg">Vytier Caregiver</span>
          </div>
          <Progress value={progress} className="h-1.5" />
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-500">
              <h2 className="text-2xl font-bold text-dark">Professional Info</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label>Full Name</Label>
                  <Input {...register("name")} placeholder="Jane Doe" />
                  {errors.name && <p className="text-red-500 text-xs">{errors.name.message}</p>}
                </div>
                <div className="space-y-1">
                  <Label>Phone</Label>
                  <Input {...register("phone")} placeholder="+1 234 567 8900" />
                  {errors.phone && <p className="text-red-500 text-xs">{errors.phone.message}</p>}
                </div>
                <div className="space-y-1">
                  <Label>Location (City, State)</Label>
                  <Input {...register("location")} placeholder="Denver, CO" />
                  {errors.location && <p className="text-red-500 text-xs">{errors.location.message}</p>}
                </div>
                <div className="space-y-1">
                  <Label>Hourly Rate ($/hr)</Label>
                  <Input
                    {...register("ratePerHour", { valueAsNumber: true })}
                    type="number"
                    placeholder="25"
                  />
                  {errors.ratePerHour && <p className="text-red-500 text-xs">{errors.ratePerHour.message}</p>}
                </div>
                <div className="space-y-1">
                  <Label>Years of Experience</Label>
                  <Input
                    {...register("yearsExperience", { valueAsNumber: true })}
                    type="number"
                    placeholder="5"
                  />
                  {errors.yearsExperience && <p className="text-red-500 text-xs">{errors.yearsExperience.message}</p>}
                </div>
              </div>
              <Button type="button" onClick={handleNext} className="w-full bg-[#10B981] hover:bg-[#10B981]/90 h-11 text-lg">
                Next Step
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-500">
              <h2 className="text-2xl font-bold text-dark">Occupations</h2>
              <p className="text-slate-500 text-sm">Select one or more that describe your professional role</p>
              <div className="grid grid-cols-2 gap-3">
                {OCCUPATIONS.map((occ) => (
                  <div
                    key={occ}
                    className={`flex items-center space-x-3 p-3 border rounded-xl cursor-pointer transition-colors ${
                      selectedOccupations.includes(occ) ? "border-[#10B981] bg-emerald-50" : "border-slate-200"
                    }`}
                    onClick={() => {
                      const current = selectedOccupations;
                      const next = current.includes(occ) ? current.filter((c) => c !== occ) : [...current, occ];
                      setValue("occupations", next, { shouldValidate: true });
                    }}
                  >
                    <Checkbox checked={selectedOccupations.includes(occ)} className="border-slate-300" />
                    <Label className="cursor-pointer">{occ}</Label>
                  </div>
                ))}
              </div>
              {errors.occupations && <p className="text-red-500 text-xs">{errors.occupations.message}</p>}
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" onClick={handleBack} className="w-1/3 h-11">Back</Button>
                <Button type="button" onClick={handleNext} className="w-2/3 bg-[#10B981] hover:bg-[#10B981]/90 h-11 text-lg">Next Step</Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-500">
              <h2 className="text-2xl font-bold text-dark">Your Skills</h2>
              <p className="text-slate-500 text-sm">What specialized care are you proficient in?</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {SKILLS.map((skill) => (
                  <div
                    key={skill}
                    className={`flex items-center space-x-3 p-3 border rounded-xl cursor-pointer transition-colors ${
                      selectedSkills.includes(skill) ? "border-[#10B981] bg-emerald-50" : "border-slate-200"
                    }`}
                    onClick={() => {
                      const current = selectedSkills;
                      const next = current.includes(skill) ? current.filter((s) => s !== skill) : [...current, skill];
                      setValue("skills", next, { shouldValidate: true });
                    }}
                  >
                    <Checkbox checked={selectedSkills.includes(skill)} className="border-slate-300" />
                    <Label className="cursor-pointer text-sm">{skill}</Label>
                  </div>
                ))}
              </div>
              {errors.skills && <p className="text-red-500 text-xs">{errors.skills.message}</p>}
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" onClick={handleBack} className="w-1/3 h-11">Back</Button>
                <Button type="button" onClick={handleNext} className="w-2/3 bg-[#10B981] hover:bg-[#10B981]/90 h-11 text-lg">Almost Done!</Button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
              <div>
                <h2 className="text-2xl font-bold text-dark">Certificates & Documents</h2>
                <p className="text-slate-500 text-sm">Upload your professional certifications (Nursing, First Aid, etc.)</p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 flex flex-col items-center justify-center bg-slate-50 relative">
                  <input
                    type="file"
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    onChange={handleUpload}
                    disabled={isUploading}
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                  <div className="bg-white p-4 rounded-full shadow-sm mb-4">
                    <Upload className="w-8 h-8 text-[#10B981]" />
                  </div>
                  <p className="font-semibold text-slate-700">{isUploading ? "Uploading..." : "Click or drag to upload certificate"}</p>
                  <p className="text-xs text-slate-400 mt-1">PDF, JPG, PNG (Max 10MB)</p>
                </div>

                {certificates.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Uploaded Files ({certificates.length})</p>
                    <div className="space-y-2">
                      {certificates.map((url, i) => (
                        <div key={i} className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-emerald-100 rounded-lg">
                              <FileText className="w-4 h-4 text-[#10B981]" />
                            </div>
                            <span className="text-sm font-medium text-slate-700 truncate max-w-[200px]">Certificate {i + 1}</span>
                            <CheckCircle className="w-4 h-4 text-emerald-500" />
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => setCertificates(prev => prev.filter((_, idx) => idx !== i))}
                            className="text-slate-400 hover:text-red-500"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" onClick={handleBack} className="w-1/3 h-12" disabled={isSubmitting}>Back</Button>
                <Button type="submit" className="w-2/3 bg-[#10B981] hover:bg-[#10B981]/90 h-12 text-lg font-bold shadow-lg shadow-emerald-200" disabled={isSubmitting || isUploading}>
                  {isSubmitting ? "Finalizing Profile..." : "Complete Onboarding"}
                </Button>
              </div>
            </div>
          )}
        </form>
      </Card>
    </div>
  );
}
