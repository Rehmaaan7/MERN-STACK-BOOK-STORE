import BookCard from "@/components/public/BookCard";
import PageTitle from "@/components/public/PageTitle";
import BookGridSkeleton from "@/components/skeletons/BookGridSkeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { useAuth } from "@/hooks/useAuth";
import { useGetWishlistQuery } from "@/features/api/userApi";

const Wishlist = () => {
  const { wishlistIds } = useAuth();
  const { data, isLoading, isError, refetch } = useGetWishlistQuery();

  // a book disappears from the page at once when its heart is switched off
  const books = (data?.books || []).filter((book) => wishlistIds.has(book._id));

  return (
    <>
      <PageTitle title="My wishlist" subtitle="Books you’ve saved for later" />

      <div className="mx-auto max-w-7xl px-4 py-8">
        {isLoading ? (
          <BookGridSkeleton count={5} className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5" />
        ) : isError ? (
          <EmptyState icon="🔌" title="Can't load your wishlist" onRetry={refetch} />
        ) : books.length === 0 ? (
          <EmptyState icon="💙" title="Your wishlist is empty" text="Tap the heart on any book to save it here." actionLabel="Discover books" to="/books" />
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5">
            {books.map((book) => <BookCard key={book._id} book={book} />)}
          </div>
        )}
      </div>
    </>
  );
};

export default Wishlist;
