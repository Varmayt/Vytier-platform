import { currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Sidebar from "@/components/shared/Sidebar";
import Navbar from "@/components/shared/Navbar";

// Care recipient shell layout with role guard
export default async function RecipientLayout({ children }: { children: React.ReactNode }) {
  const clerkUser = await currentUser();
  if (!clerkUser) redirect("/sign-in");

  const dbUser = await prisma.user.findUnique({ where: { clerkId: clerkUser.id } });
  if (!dbUser || dbUser.role !== "RECIPIENT") redirect("/dashboard");

  return (
    <div className="flex h-screen bg-background relative">
      <Sidebar role="RECIPIENT" />
      <div className="flex flex-col flex-1 overflow-hidden relative">
        <Navbar user={dbUser} />
        <main className="flex-1 overflow-y-auto p-6 md:p-8 lg:p-10 transition-all duration-300 scroll-smooth">
          <div className="max-w-[1440px] mx-auto animate-in fade-in slide-in-from-bottom-2 duration-700">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
