import BookCardSkeleton from "@/components/skeletons/BookCardSkeleton";

const BookGridSkeleton = ({ count = 8, className = "grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4" }) => (
  <div className={className}>
    {Array.from({ length: count }).map((_, index) => (
      <BookCardSkeleton key={index} />
    ))}
  </div>
);

export default BookGridSkeleton;
