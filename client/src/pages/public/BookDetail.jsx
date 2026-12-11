import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Heart, Minus, Plus, Share2, ShoppingCart, Trash2, Zap } from "lucide-react";
import BookCover from "@/components/public/BookCover";
import Price from "@/components/public/Price";
import { Rating, RatingInput } from "@/components/public/Rating";
import ScrollRow from "@/components/public/ScrollRow";
import BookDetailSkeleton from "@/components/skeletons/BookDetailSkeleton";
import ListSkeleton from "@/components/skeletons/ListSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Spinner } from "@/components/ui/loaders";
import { Tabs } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { useWishlist } from "@/hooks/useWishlist";
import { useGetSingleBookQuery } from "@/features/api/bookApi";
import {
  useAddReviewMutation,
  useDeleteReviewMutation,
  useGetBookReviewsQuery,
} from "@/features/api/reviewApi";
import { notify } from "@/lib/notify";
import { formatDate } from "@/lib/utils";

const BookDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { add } = useCart();
  const { isLiked, toggle } = useWishlist();
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState("details");

  const { data, isLoading, isError } = useGetSingleBookQuery(slug);
  const book = data?.book;
  const { data: reviewData, isLoading: reviewsLoading } = useGetBookReviewsQuery(book?._id, { skip: !book });
  const [addReview, { isLoading: savingReview }] = useAddReviewMutation();
  const [deleteReview] = useDeleteReviewMutation();

  const reviews = reviewData?.reviews || [];
  const myReview = isAuthenticated ? reviews.find((review) => review.user?._id === user._id) : null;

  // the review form: starts with my old review (if I have one)
  const [form, setForm] = useState({ rating: 0, comment: "" });
  const [formFor, setFormFor] = useState(null);
  const formKey = myReview?._id || "new";
  if (book && formFor !== `${book._id}:${formKey}`) {
    setFormFor(`${book._id}:${formKey}`);
    setForm(myReview ? { rating: myReview.rating, comment: myReview.comment } : { rating: 0, comment: "" });
  }

  if (isLoading) return <BookDetailSkeleton />;
  if (isError || !book) {
    return <EmptyState icon="📕" title="Book not found" text="It may have been removed." actionLabel="Browse books" to="/books" />;
  }

  const soldOut = book.stock <= 0;
  const maxQty = Math.min(book.stock, 20);

  const handleReview = async (event) => {
    event.preventDefault();
    if (!form.rating) {
      notify.error({ message: "please choose a star rating" });
      return;
    }
    try {
      await addReview({ bookId: book._id, ...form }).unwrap();
      notify.success(myReview ? "review updated" : "thanks for your review!");
    } catch (error) {
      notify.error(error);
    }
  };

  const handleDeleteReview = (id) =>
    notify.confirm({
      title: "Delete this review?",
      onConfirm: async () => {
        await deleteReview(id).unwrap();
        notify.success("review deleted");
      },
    });

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: book.title, url: location.href });
      } else {
        await navigator.clipboard.writeText(location.href);
        notify.success("link copied");
      }
    } catch {
      // the visitor closed the share window
    }
  };

  const details = [
    ["Author", book.author],
    ["Category", book.category],
    ["Publisher", book.publisher],
    ["Language", book.language],
    ["Pages", book.pages || null],
    ["Published", book.publishedYear < 0 ? `${Math.abs(book.publishedYear)} BCE` : book.publishedYear],
    ["ISBN", book.isbn],
  ].filter(([, value]) => value);

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 py-6">
        <nav className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-foreground">Home</Link> /
          <Link to="/books" className="hover:text-foreground">Books</Link> /
          <Link to={`/books?category=${encodeURIComponent(book.category)}`} className="hover:text-foreground">{book.category}</Link> /
          <span className="max-w-48 truncate text-foreground">{book.title}</span>
        </nav>

        <div className="mt-6 grid gap-10 md:grid-cols-[320px_1fr]">
          <div className="mx-auto w-full max-w-xs md:max-w-none">
            <BookCover book={book} className="shadow-2xl" />
          </div>

          <div>
            <span className="text-sm font-semibold tracking-wide text-primary uppercase">{book.category}</span>
            <h1 className="mt-1 text-3xl font-extrabold md:text-4xl">{book.title}</h1>
            <p className="mt-1 text-lg text-muted-foreground">
              by <Link to={`/books?q=${encodeURIComponent(book.author)}`} className="font-medium text-foreground hover:text-primary">{book.author}</Link>
            </p>
            {book.seller?.fullName && (
              <p className="mt-1 text-sm text-muted-foreground">Sold by <b>{book.seller.fullName}</b></p>
            )}
            <div className="mt-3"><Rating value={book.ratingAvg} count={book.ratingCount} size={18} /></div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Price book={book} large />
              {book.discountPercent > 0 && <Badge>Save {book.discountPercent}%</Badge>}
              {soldOut ? (
                <Badge variant="destructive">Out of stock</Badge>
              ) : book.stock <= 5 ? (
                <Badge variant="warning">Only {book.stock} left</Badge>
              ) : (
                <Badge variant="success">In stock</Badge>
              )}
            </div>

            <p className="mt-5 max-w-2xl leading-relaxed text-foreground/80">{book.description || "No description available yet."}</p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-lg border border-border">
                <Button variant="ghost" size="icon-sm" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={soldOut} aria-label="Decrease"><Minus /></Button>
                <span className="grid w-12 place-items-center text-sm font-semibold">{qty}</span>
                <Button variant="ghost" size="icon-sm" onClick={() => setQty((q) => Math.min(maxQty, q + 1))} disabled={soldOut} aria-label="Increase"><Plus /></Button>
              </div>
              <Button disabled={soldOut} onClick={() => add(book, qty)}>
                <ShoppingCart /> {book.price === 0 ? "Get it free" : "Add to cart"}
              </Button>
              <Button variant="secondary" disabled={soldOut} onClick={() => add(book, qty, { silent: true }) && navigate("/cart")}>
                <Zap /> Buy now
              </Button>
              <Button variant="outline" size="icon" onClick={() => toggle(book._id)} aria-label="Wishlist">
                <Heart className={isLiked(book._id) ? "fill-primary text-primary" : ""} />
              </Button>
              <Button variant="outline" size="icon" onClick={handleShare} aria-label="Share"><Share2 /></Button>
            </div>
            {isAdmin && <Link to="/admin/books" className="mt-3 inline-block text-sm text-primary hover:underline">Edit in admin panel →</Link>}
          </div>
        </div>

        <Tabs
          className="mt-12"
          value={tab}
          onValueChange={setTab}
          tabs={[
            { value: "details", label: "Details" },
            { value: "reviews", label: `Reviews (${reviews.length})` },
          ]}
        />

        {tab === "details" && (
          <dl className="mt-6 grid max-w-3xl gap-x-8 gap-y-3 sm:grid-cols-2">
            {details.map(([label, value]) => (
              <div key={label} className="flex justify-between border-b border-border pb-2">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
            {book.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2 sm:col-span-2">
                {book.tags.map((tag) => (
                  <Link key={tag} to={`/books?q=${encodeURIComponent(tag)}`}><Badge variant="outline">#{tag}</Badge></Link>
                ))}
              </div>
            )}
          </dl>
        )}

        {tab === "reviews" && (
          <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_380px]">
            <div className="space-y-4">
              {reviewsLoading && <ListSkeleton count={2} />}
              {!reviewsLoading && reviews.length === 0 && (
                <p className="text-muted-foreground">No reviews yet — be the first to share your thoughts.</p>
              )}
              {reviews.map((review) => (
                <article key={review._id} className="rounded-xl border border-border p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 place-items-center rounded-full bg-primary/15 font-bold text-primary">{review.user?.fullName?.[0] || "?"}</span>
                      <div>
                        <p className="leading-tight font-semibold">{review.user?.fullName || "Reader"}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Rating value={review.rating} showCount={false} />
                      {(isAdmin || review.user?._id === user?._id) && (
                        <Button variant="destructive" size="icon-xs" onClick={() => handleDeleteReview(review._id)} aria-label="Delete review"><Trash2 /></Button>
                      )}
                    </div>
                  </div>
                  {review.comment && <p className="mt-3 text-foreground/80">{review.comment}</p>}
                </article>
              ))}
            </div>

            <div className="h-fit rounded-xl border border-border bg-muted/50 p-5">
              <h3 className="mb-3 text-lg font-bold">{myReview ? "Edit your review" : "Write a review"}</h3>
              {isAuthenticated ? (
                <form onSubmit={handleReview} className="space-y-3">
                  <RatingInput value={form.rating} onChange={(rating) => setForm((f) => ({ ...f, rating }))} />
                  <Textarea rows={4} maxLength={1500} placeholder="What did you think? (optional)" value={form.comment} onChange={(event) => setForm((f) => ({ ...f, comment: event.target.value }))} />
                  <Button className="w-full" disabled={savingReview}>
                    {savingReview ? <Spinner /> : myReview ? "Update review" : "Submit review"}
                  </Button>
                </form>
              ) : (
                <p className="text-sm">
                  Please <Link className="text-primary underline" to="/login" state={{ from: `/books/${slug}` }}>log in</Link> to write a review.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <ScrollRow title="You might also like" subtitle={`More in ${book.category}`} books={data.related} />
    </>
  );
};

export default BookDetail;
