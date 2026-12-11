import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Search } from "lucide-react";
import BookCover from "@/components/public/BookCover";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const HeroSection = ({ books = [], totalBooks, loading }) => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const handleSearch = (event) => {
    event.preventDefault();
    navigate(search.trim() ? `/books?q=${encodeURIComponent(search.trim())}` : "/books");
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/10">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-20">
        <div>
          <Badge variant="primarySoft" className="mb-4 border-primary/40 py-1">
            📚 {totalBooks || "40+"} titles in stock
          </Badge>
          <h1 className="text-4xl leading-tight font-extrabold md:text-6xl">
            Find your next <span className="text-primary">great read</span> today.
          </h1>
          <p className="mt-4 max-w-lg text-lg text-muted-foreground">
            From free classics to modern bestsellers — discover, wishlist and order books you’ll love, delivered to your door.
          </p>

          <form onSubmit={handleSearch} className="mt-6 flex max-w-lg gap-2">
            <div className="relative flex-1">
              <Search size={16} className="pointer-events-none absolute top-1/2 left-3 z-10 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-10 pl-9"
                placeholder="Search by title, author or ISBN"
                aria-label="Search books"
              />
            </div>
            <Button className="h-10">Search</Button>
          </form>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/books" className={cn(buttonVariants({ variant: "secondary" }), "h-10")}>
              Browse all books <ArrowRight />
            </Link>
            <Link to="/books?free=true" className={cn(buttonVariants({ variant: "outline" }), "h-10")}>
              Read for free
            </Link>
          </div>
        </div>

        <div className="relative mx-auto hidden h-80 w-full max-w-md md:block">
          {loading
            ? [0, 1, 2].map((index) => (
                <Skeleton key={index} className="absolute aspect-[2/3] w-40 lg:w-48" style={{ left: `${index * 28}%`, top: `${index === 1 ? 0 : 14}%` }} />
              ))
            : books.slice(0, 3).map((book, index) => (
                <Link
                  key={book._id}
                  to={`/books/${book.slug}`}
                  className="absolute w-40 transition hover:z-10 hover:scale-105 lg:w-48"
                  style={{
                    left: `${index * 28}%`,
                    top: `${index === 1 ? 0 : 14}%`,
                    transform: `rotate(${(index - 1) * 7}deg)`,
                    zIndex: index === 1 ? 2 : 1,
                  }}
                >
                  <BookCover book={book} className="shadow-2xl" />
                </Link>
              ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
