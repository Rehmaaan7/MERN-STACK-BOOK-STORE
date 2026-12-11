import { Skeleton } from "@/components/ui/skeleton";

const BookDetailSkeleton = () => (
  <div className="mx-auto max-w-7xl px-4 py-6">
    <Skeleton className="h-4 w-64" />
    <div className="mt-6 grid gap-10 md:grid-cols-[320px_1fr]">
      <Skeleton className="mx-auto aspect-[2/3] w-full max-w-xs md:max-w-none" />
      <div className="space-y-4">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-24 w-full max-w-2xl" />
        <div className="flex gap-3">
          <Skeleton className="h-9 w-28" />
          <Skeleton className="h-9 w-36" />
          <Skeleton className="h-9 w-32" />
        </div>
      </div>
    </div>
  </div>
);

export default BookDetailSkeleton;
