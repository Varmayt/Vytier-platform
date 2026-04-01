"use client";
import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import GuardianOnboarding from "@/components/onboarding/GuardianOnboarding";
import CaregiverOnboarding from "@/components/onboarding/CaregiverOnboarding";
import RecipientOnboarding from "@/components/onboarding/RecipientOnboarding";

export default function OnboardingPage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoaded || !user) return;
    // Read role from sessionStorage (set at role-select page)
    const storedRole = sessionStorage.getItem("vytier_role");
    if (storedRole) {
      setRole(storedRole);
      // Save role to Clerk unsafeMetadata so webhook can read it
      user.update({ unsafeMetadata: { role: storedRole } });
    } else {
      // If no role stored, redirect to role selection
      router.push("/select-role");
    }
  }, [isLoaded, user, router]);

  if (!isLoaded || !role) {
    return <div className="min-h-screen flex items-center justify-center"><p>Loading...</p></div>;
  }

  if (role === "GUARDIAN") return <GuardianOnboarding />;
  if (role === "CAREGIVER") return <CaregiverOnboarding />;
  if (role === "RECIPIENT") return <RecipientOnboarding />;

  return null;
}
