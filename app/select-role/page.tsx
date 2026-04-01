"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, Heart, User } from "lucide-react";

// User selects their role before signing up
// Role is stored in sessionStorage and picked up during onboarding
export default function SelectRolePage() {
  const [selected, setSelected] = useState<string | null>(null);
  const router = useRouter();

  const roles = [
    {
      id: "GUARDIAN",
      icon: Shield,
      title: "Guardian",
      desc: "Manage care for a family member or loved one",
      color: "border-[#1B4FD8] text-[#1B4FD8]", // Using guardian color hex
    },
    {
      id: "CAREGIVER",
      icon: Heart,
      title: "Caregiver",
      desc: "Provide professional care services",
      color: "border-[#10B981] text-[#10B981]", // Using caregiver color hex
    },
    {
      id: "RECIPIENT",
      icon: User,
      title: "Care Recipient",
      desc: "Receive and track your care",
      color: "border-[#F59E0B] text-[#F59E0B]", // Using recipient color hex
    },
  ];

  const handleContinue = () => {
    if (!selected) return;
    sessionStorage.setItem("vytier_role", selected);
    router.push("/sign-up");
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <h1 className="text-3xl font-bold text-dark mb-2">Join Vytier</h1>
      <p className="text-slate-600 mb-8">Select your role to get started</p>
      <div className="grid grid-cols-1 gap-4 w-full max-w-lg mb-8">
        {roles.map((role) => {
          const Icon = role.icon;
          return (
            <Card
              key={role.id}
              onClick={() => setSelected(role.id)}
              className={`p-6 cursor-pointer border-2 transition-all rounded-xl flex items-center gap-4 ${
                selected === role.id ? role.color + " bg-slate-50" : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <Icon className={`w-8 h-8 ${selected === role.id ? "" : "text-slate-400"}`} />
              <div>
                <p className="font-semibold text-slate-900">{role.title}</p>
                <p className="text-sm text-slate-500">{role.desc}</p>
              </div>
            </Card>
          );
        })}
      </div>
      <Button onClick={handleContinue} disabled={!selected} className="w-full max-w-lg h-12 text-lg">
        Continue as {selected ? roles.find((r) => r.id === selected)?.title : "..."}
      </Button>
    </div>
  );
}
