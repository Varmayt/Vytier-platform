"use client";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { UserRole } from "@/types";

interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

// Client-side HOC that redirects if user's role is not in allowedRoles
export default function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const { user, isLoaded } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isLoaded) return;
    const role = user?.unsafeMetadata?.role as UserRole;
    if (!role || !allowedRoles.includes(role)) {
      router.push("/dashboard");
    }
  }, [isLoaded, user, allowedRoles, router]);

  return <>{children}</>;
}
