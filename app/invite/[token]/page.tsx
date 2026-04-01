import { prisma } from "@/lib/prisma";
import { 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Calendar, 
  Shield, 
  ChevronRight, 
  Heart, 
  Clock,
  ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { formatDate } from "@/lib/utils";

interface InvitePageProps {
  params: { token: string };
  searchParams: { success?: string; error?: string };
}

export default async function InvitePage({ params, searchParams }: InvitePageProps) {
  const { token } = params;

  const invitation = await prisma.invitation.findUnique({
    where: { token },
    include: { sender: true },
  });

  if (!invitation) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <Card className="max-w-md w-full p-10 text-center rounded-3xl border-none shadow-xl bg-white">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-6 opacity-80" />
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Invalid Invitation</h1>
          <p className="text-slate-500 text-sm mb-8 leading-relaxed">
            This link is broken or has been removed. Please contact the person who sent it to you for a fresh invitation.
          </p>
          <Link href="/">
            <Button className="w-full bg-slate-900 hover:bg-slate-800 rounded-xl h-11 font-bold">Return Home</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const isExpired = new Date() > invitation.expiresAt;
  const metadata = invitation.metadata as any;

  // Handle Success/Error status messages (from quick actions)
  if (searchParams.success || searchParams.error || invitation.status !== "PENDING" || isExpired) {
    let title = "Invitation Response Recorded";
    let desc = "Your response has been processed successfully.";
    let ColorIcon = CheckCircle2;
    let iconClass = "text-[#10B981]";

    if (isExpired || searchParams.error === "invalid_or_expired") {
      title = "Invitation Expired";
      desc = "This invitation is older than 7 days and has expired for security reasons.";
      ColorIcon = AlertCircle;
      iconClass = "text-amber-500";
    } else if (invitation.status === "REJECTED" || searchParams.success === "declined") {
      title = "Invitation Declined";
      desc = "You have declined this invitation. The sender has been notified.";
      ColorIcon = XCircle;
      iconClass = "text-red-500";
    }

    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <Card className="max-w-md w-full p-10 text-center rounded-3xl border-none shadow-xl bg-white animate-in zoom-in-95 duration-500">
          <ColorIcon className={cn("w-16 h-16 mx-auto mb-6 opacity-90", iconClass)} />
          <h1 className="text-2xl font-bold text-slate-800 mb-2">{title}</h1>
          <p className="text-slate-500 text-sm leading-relaxed mb-10">{desc}</p>
          <Link href="/dashboard" className="contents">
            <Button className="w-full bg-[#1B4FD8] hover:bg-[#1B4FD8]/90 h-12 rounded-xl font-bold shadow-lg shadow-blue-100 flex items-center justify-center gap-2">
              Go to Dashboard <ChevronRight className="w-4 h-4" />
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  // Pending Invite View
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 font-sans selection:bg-blue-100">
      <div className="max-w-lg w-full space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-1000">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1B4FD8]/5 border border-[#1B4FD8]/10 text-[#1B4FD8] text-xs font-bold uppercase tracking-widest mb-4">
            <Shield className="w-3.5 h-3.5" />
            Vytier Secure Invite
          </div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Care Invitation</h1>
          <p className="text-slate-500 font-medium">Join the circle of care for a loved one</p>
        </div>

        <Card className="p-10 border-none bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/50 relative overflow-hidden group">
          <div className={cn("absolute top-0 left-0 w-full h-2", invitation.type === "CAREGIVER_INVITE" ? "bg-[#10B981]" : "bg-[#1B4FD8]")} />
          
          <div className="flex flex-col items-center mb-10">
            <div className="relative mb-6 group-hover:scale-105 transition-transform duration-500">
              <Avatar className="w-24 h-24 border-4 border-white shadow-2xl ring-1 ring-slate-100">
                <AvatarImage src={invitation.sender.image || undefined} />
                <AvatarFallback className="bg-slate-100 text-slate-400 font-bold text-2xl uppercase">
                  {invitation.sender.name?.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-2 -right-2 bg-[#1B4FD8] p-2 rounded-full border-4 border-white shadow-lg">
                <Heart className="w-4 h-4 text-white fill-white" />
              </div>
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-1">{invitation.sender.name}</h3>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Inviting Guardian</span>
          </div>

          <div className="space-y-6 text-center">
            <div className="bg-slate-50/80 p-6 rounded-3xl border border-slate-100">
              <p className="text-slate-600 text-sm leading-relaxed">
                You've been invited to join the care team for 
                <strong className="block text-lg text-slate-900 mt-1 font-extrabold tracking-tight">
                  {metadata.recipientName || "a care recipient"}
                </strong>
              </p>
            </div>

            <div className="flex flex-col gap-4">
              <InviteActions token={token} />
              <p className="text-[11px] text-slate-400 font-medium flex items-center justify-center gap-2">
                <Clock className="w-3 h-3" />
                This invitation expires on {formatDate(invitation.expiresAt)}
              </p>
            </div>
          </div>
        </Card>
        
        <div className="flex flex-col items-center gap-2 opacity-30 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-700">
          <img src="/vytier-footer.svg" alt="Vytier Logo" className="h-6" />
          <p className="text-[10px] font-bold text-slate-400 tracking-[0.2em] uppercase">Built for Care Professionals</p>
        </div>
      </div>
    </div>
  );
}

// Client Component for actions
function InviteActions({ token }: { token: string }) {
  return <div className="grid grid-cols-1 gap-3">
    <Button 
      variant="default"
      className="bg-[#10B981] hover:bg-[#10B981]/90 h-14 rounded-2xl font-bold text-lg shadow-xl shadow-emerald-200"
      onClick={async () => {
        // We'll use the quick-accept route for consistency
        window.location.href = `/api/invitations/quick-accept?token=${token}`;
      }}
    >
      Accept Care Invitation
    </Button>
    <Button 
      variant="outline"
      className="h-14 rounded-2xl font-bold border-red-100 text-red-500 hover:bg-red-50 transition-all"
      onClick={async () => {
        window.location.href = `/api/invitations/quick-decline?token=${token}`;
      }}
    >
      Decline Invitation
    </Button>
  </div>
}

// Fixed import for cn in server component context
function cn(...classes: any[]) {
  return classes.filter(Boolean).join(" ");
}
