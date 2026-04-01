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

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Enter a valid phone number"),
});

type FormData = z.infer<typeof schema>;

// Guardian onboarding: collects name and phone
// Saves to User model via PATCH /api/onboarding/guardian
export default function GuardianOnboarding() {
  const { toast } = useToast();
  const router = useRouter();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      const res = await fetch("/api/onboarding/guardian", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        toast({ title: "Error", description: "Failed to save profile", variant: "destructive" });
        return;
      }
      sessionStorage.removeItem("vytier_role");
      router.push("/guardian/dashboard");
    } catch (error) {
      toast({ title: "Error", description: "Something went wrong", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md p-8 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-2xl font-bold text-[#1B4FD8] mb-1">Set Up Your Profile</h2>
        <p className="text-slate-500 text-sm mb-6">Tell us a bit about yourself as a Guardian</p>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label>Full Name</Label>
            <Input {...register("name")} placeholder="Jane Doe" className="mt-1" />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <Label>Phone Number</Label>
            <Input {...register("phone")} placeholder="+1 234 567 8900" className="mt-1" />
            {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
          </div>
          <Button type="submit" className="w-full mt-2 bg-[#1B4FD8] hover:bg-[#1B4FD8]/90" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Continue to Dashboard"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
