import { StatsSkeleton, RecipientCardSkeleton } from "@/components/shared/Skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function GuardianLoading() {
  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in duration-1000 p-8 pt-4">
      <div className="bg-white p-10 rounded-[4rem] border border-slate-100 shadow-sm flex justify-between items-center">
         <div className="space-y-3">
            <Skeleton className="h-10 w-64 rounded-2xl" />
            <Skeleton className="h-4 w-48 rounded-lg" />
         </div>
         <Skeleton className="h-14 w-40 rounded-[2rem]" />
      </div>

      <StatsSkeleton />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {[1, 2, 3, 4].map((i) => (
          <RecipientCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
