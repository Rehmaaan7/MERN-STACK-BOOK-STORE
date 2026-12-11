import { Skeleton } from "@/components/ui/skeleton";

// rows of a table while the data is loading
const TableSkeleton = ({ rows = 6, columns = 5 }) => (
  <div className="divide-y divide-border rounded-xl border border-border">
    {Array.from({ length: rows }).map((_, row) => (
      <div key={row} className="flex items-center gap-4 p-4">
        <Skeleton className="size-10 shrink-0 rounded-md" />
        {Array.from({ length: columns - 1 }).map((__, column) => (
          <Skeleton key={column} className="h-4 flex-1" />
        ))}
      </div>
    ))}
  </div>
);

export default TableSkeleton;
