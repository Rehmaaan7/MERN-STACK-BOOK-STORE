import { Skeleton } from "@/components/ui/skeleton";

// cards in a list (orders, reviews, messages)
const ListSkeleton = ({ count = 3, className = "h-28" }) => (
  <div className="space-y-4">
    {Array.from({ length: count }).map((_, index) => (
      <Skeleton key={index} className={`${className} w-full rounded-xl`} />
    ))}
  </div>
);

export default ListSkeleton;
