import { Skeleton } from "@/components/ui/skeleton";

const BookCardSkeleton = () => (
  <div className="rounded-xl border border-border p-3">
    <Skeleton className="aspect-[2/3] w-full" />
    <Skeleton className="mt-3 h-3 w-1/3" />
    <Skeleton className="mt-2 h-4 w-3/4" />
    <Skeleton className="mt-2 h-3 w-1/2" />
    <div className="mt-3 flex items-center justify-between">
      <Skeleton className="h-5 w-16" />
      <Skeleton className="size-8 rounded-full" />
    </div>
  </div>
);

export default BookCardSkeleton;
