import { useDispatch, useSelector } from "react-redux";
import {
  MAX_QTY,
  addItem,
  clearCart,
  removeItem,
  selectCartCount,
  selectCartSubtotal,
  setCoupon,
  setQuantity,
  syncCart,
} from "@/features/cartSlice";
import { notify } from "@/lib/notify";

// the cart from anywhere in the app (with the notifications)
export const useCart = () => {
  const dispatch = useDispatch();
  const items = useSelector((state) => state.cart.items);
  const coupon = useSelector((state) => state.cart.coupon);
  const count = useSelector(selectCartCount);
  const subtotal = useSelector(selectCartSubtotal);

  // returns true if the book was added
  const add = (book, qty = 1, { silent = false } = {}) => {
    if (book.stock <= 0) {
      notify.error({ message: "sorry, this book is out of stock" });
      return false;
    }

    const limit = Math.min(book.stock, MAX_QTY);
    const inCart = items.find((item) => item.bookId === book._id)?.qty || 0;
    if (inCart >= limit) {
      notify.error({ message: `only ${limit} available` });
      return false;
    }

    dispatch(addItem({ book, qty }));
    if (!silent) {
      notify.success("added to cart", book.title);
    }
    return true;
  };

  return {
    items,
    coupon,
    count,
    subtotal,
    add,
    setQty: (bookId, qty) => dispatch(setQuantity({ bookId, qty })),
    remove: (bookId) => dispatch(removeItem(bookId)),
    clear: () => dispatch(clearCart()),
    applyCoupon: (code) => dispatch(setCoupon(code)),
    sync: (fresh) => dispatch(syncCart(fresh)),
  };
};
