import { AppointmentCardSkeleton } from "@/components/shared/Skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function RecipientLoading() {
  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in duration-1000 p-8 pt-4">
      <div className="bg-white p-10 rounded-[4rem] border border-slate-100 shadow-sm flex justify-between items-center">
         <div className="space-y-3">
            <Skeleton className="h-10 w-64 rounded-2xl" />
            <Skeleton className="h-4 w-48 rounded-lg" />
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[1, 2, 3].map((i) => (
          <AppointmentCardSkeleton key={i} />
        ))}
      </div>
      
      <div className="bg-white p-12 rounded-[4rem] border border-slate-100 shadow-sm space-y-6">
         <Skeleton className="h-8 w-48 rounded-lg" />
         <div className="space-y-4">
            {[1, 2].map(i => <Skeleton key={i} className="h-24 w-full rounded-3xl" />)}
         </div>
      </div>
    </div>
  );
}
