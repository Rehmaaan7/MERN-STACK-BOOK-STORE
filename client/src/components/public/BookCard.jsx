import { Link } from "react-router-dom";
import { Heart, ShoppingCart } from "lucide-react";
import BookCover from "@/components/public/BookCover";
import Price from "@/components/public/Price";
import { Rating } from "@/components/public/Rating";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/useCart";
import { useWishlist } from "@/hooks/useWishlist";
import { cn } from "@/lib/utils";

const BookCard = ({ book, className }) => {
  const { add } = useCart();
  const { isLiked, toggle } = useWishlist();
  const liked = isLiked(book._id);
  const soldOut = book.stock <= 0;

  return (
    <div
      className={cn(
        "group flex flex-col rounded-xl border border-border bg-background p-3 transition hover:-translate-y-1 hover:shadow-xl",
        className,
      )}
    >
      <div className="relative">
        <Link to={`/books/${book.slug}`} aria-label={book.title}>
          <BookCover book={book} className="transition group-hover:shadow-xl" />
        </Link>

        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {book.price === 0 && <Badge variant="success" className="bg-success text-white">FREE</Badge>}
          {book.discountPercent > 0 && <Badge>-{book.discountPercent}%</Badge>}
          {soldOut && <Badge variant="secondary">Sold out</Badge>}
        </div>

        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => toggle(book._id)}
          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute top-2 right-2 rounded-full bg-background/90 shadow hover:bg-background"
        >
          <Heart className={cn(liked && "fill-primary text-primary")} />
        </Button>
      </div>

      <div className="mt-3 flex flex-1 flex-col gap-1">
        <span className="text-[0.7rem] font-medium tracking-wide text-primary uppercase">{book.category}</span>
        <Link to={`/books/${book.slug}`} className="line-clamp-2 leading-snug font-semibold hover:text-primary">
          {book.title}
        </Link>
        <p className="line-clamp-1 text-sm text-muted-foreground">{book.author}</p>
        <Rating value={book.ratingAvg} count={book.ratingCount} />

        <div className="mt-auto flex items-center justify-between pt-2">
          <Price book={book} />
          <Button
            size="icon-sm"
            className="rounded-full"
            disabled={soldOut}
            onClick={() => add(book)}
            aria-label={`Add ${book.title} to cart`}
          >
            <ShoppingCart />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default BookCard;
