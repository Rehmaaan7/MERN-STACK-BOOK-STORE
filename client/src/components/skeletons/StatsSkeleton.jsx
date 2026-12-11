import { Skeleton } from "@/components/ui/skeleton";

// dashboard: stat cards + two panels
const StatsSkeleton = ({ cards = 4 }) => (
  <div className="space-y-8">
    <Skeleton className="h-8 w-48" />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: cards }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 rounded-xl border border-border p-5">
          <Skeleton className="size-12 rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-6 w-24" />
          </div>
        </div>
      ))}
    </div>
    <div className="grid gap-6 lg:grid-cols-2">
      <Skeleton className="h-64 rounded-xl" />
      <Skeleton className="h-64 rounded-xl" />
    </div>
  </div>
);

export default StatsSkeleton;
