import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "@/components/ui/sonner"; // Using sonner as Toaster
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Vytier — Healthcare Coordination",
  description: "Connecting guardians, caregivers, and care recipients",
};

import SyncUser from "@/components/shared/SyncUser";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider shadow-2xl>
      <html lang="en">
        <body className={`${inter.className} bg-background selection:bg-blue-100`}>
          <SyncUser>
            {children}
          </SyncUser>
          <Toaster position="top-center" richColors />
        </body>
      </html>
    </ClerkProvider>
  );
}
