import { useToggleWishlistMutation } from "@/features/api/userApi";
import { useAuth } from "@/hooks/useAuth";
import { notify } from "@/lib/notify";

export const useWishlist = () => {
  const { isAuthenticated, wishlistIds } = useAuth();
  const [toggleWishlist] = useToggleWishlistMutation();

  const isLiked = (bookId) => wishlistIds.has(bookId);

  const toggle = async (bookId) => {
    if (!isAuthenticated) {
      notify.info("log in to save books", "your wishlist is saved in your account");
      return;
    }
    try {
      const result = await toggleWishlist(bookId).unwrap();
      notify.success(result.message);
    } catch (error) {
      notify.error(error);
    }
  };

  return { isLiked, toggle, count: wishlistIds.size };
};
