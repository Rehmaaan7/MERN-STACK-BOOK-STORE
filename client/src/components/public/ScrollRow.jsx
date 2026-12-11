import { useRef } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import BookCard from "@/components/public/BookCard";
import BookCardSkeleton from "@/components/skeletons/BookCardSkeleton";
import { Button } from "@/components/ui/button";

// a titled row of books you can scroll sideways
const ScrollRow = ({ title, subtitle, books, loading, to }) => {
  const rowRef = useRef(null);

  const scroll = (direction) => {
    rowRef.current?.scrollBy({
      left: direction * rowRef.current.clientWidth * 0.85,
      behavior: "smooth",
    });
  };

  if (!loading && (!books || books.length === 0)) {
    return null;
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold md:text-3xl">{title}</h2>
          {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          {to && (
            <Link to={to} className="mr-2 hidden text-sm font-medium text-primary hover:underline sm:inline">
              View all
            </Link>
          )}
          <Button variant="outline" size="icon-sm" className="rounded-full" onClick={() => scroll(-1)} aria-label="Scroll left">
            <ChevronLeft />
          </Button>
          <Button variant="outline" size="icon-sm" className="rounded-full" onClick={() => scroll(1)} aria-label="Scroll right">
            <ChevronRight />
          </Button>
        </div>
      </div>

      <div ref={rowRef} className="snap-row">
        {loading
          ? Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="w-44 sm:w-52">
                <BookCardSkeleton />
              </div>
            ))
          : books.map((book) => <BookCard key={book._id} book={book} className="w-44 sm:w-52" />)}
      </div>
    </section>
  );
};

export default ScrollRow;
