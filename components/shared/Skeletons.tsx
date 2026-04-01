import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";

export function RecipientCardSkeleton() {
  return (
    <Card className="p-8 rounded-[3rem] border-slate-100 bg-white shadow-xl shadow-slate-200/20 flex flex-col justify-between h-80">
      <div className="flex items-center gap-6">
        <Skeleton className="h-16 w-16 rounded-2xl" />
        <div className="space-y-3">
          <Skeleton className="h-6 w-32 rounded-lg" />
          <Skeleton className="h-4 w-24 rounded-lg" />
        </div>
      </div>
      <div className="space-y-3">
        <div className="flex gap-2">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
        <Skeleton className="h-4 w-full rounded-lg" />
        <Skeleton className="h-4 w-2/3 rounded-lg" />
      </div>
    </Card>
  );
}

export function AppointmentCardSkeleton() {
  return (
    <Card className="p-8 rounded-[3rem] border-slate-100 bg-white shadow-xl shadow-slate-200/20 flex items-center justify-between gap-10 h-32">
      <div className="flex items-center gap-6 flex-1">
        <Skeleton className="h-16 w-16 rounded-2xl" />
        <div className="space-y-3">
          <Skeleton className="h-6 w-40 rounded-lg" />
          <div className="flex gap-3">
            <Skeleton className="h-4 w-24 rounded-lg" />
            <Skeleton className="h-4 w-20 rounded-lg" />
          </div>
        </div>
      </div>
      <Skeleton className="h-10 w-32 rounded-xl" />
    </Card>
  );
}

export function NotificationSkeleton() {
  return (
    <div className="px-5 py-6 flex items-start gap-4 border-b border-slate-50">
      <Skeleton className="h-10 w-10 rounded-xl shrink-0" />
      <div className="space-y-2 flex-1">
        <div className="flex justify-between">
          <Skeleton className="h-4 w-32 rounded-lg" />
          <Skeleton className="h-3 w-16 rounded-lg" />
        </div>
        <Skeleton className="h-4 w-full rounded-lg" />
        <Skeleton className="h-4 w-2/3 rounded-lg" />
      </div>
    </div>
  );
}

export function StatsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
      {[1, 2, 3, 4].map((i) => (
        <Card key={i} className="p-10 rounded-[3rem] border-slate-100 bg-white shadow-2xl shadow-slate-200/20">
          <div className="space-y-4">
             <Skeleton className="h-4 w-32 rounded-lg" />
             <Skeleton className="h-10 w-24 rounded-lg" />
             <Skeleton className="h-4 w-40 rounded-lg opacity-50" />
          </div>
        </Card>
      ))}
    </div>
  );
}
