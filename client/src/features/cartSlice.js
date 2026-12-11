import { createSlice } from "@reduxjs/toolkit";

const CART_KEY = "bookstore_cart";
export const MAX_QTY = 20;

const emptyCart = { items: [], coupon: "" };

export const loadCart = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY));
    return saved && Array.isArray(saved.items) ? saved : emptyCart;
  } catch {
    return emptyCart;
  }
};

export const saveCart = (cart) => {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {
    // storage full or blocked, the cart just will not survive a refresh
  }
};

// only what the cart needs to show a book
const cartBook = (book) => ({
  title: book.title,
  author: book.author,
  slug: book.slug,
  coverImage: book.coverImage,
  finalPrice: book.finalPrice,
  price: book.price,
  stock: book.stock,
});

// item = { bookId, qty, book: { title, author, slug, coverImage, finalPrice, price, stock } }
const cartSlice = createSlice({
  name: "cart",
  initialState: emptyCart,
  reducers: {
    addItem: (state, action) => {
      const { book, qty } = action.payload;
      const limit = Math.min(book.stock, MAX_QTY);
      const item = state.items.find((i) => i.bookId === book._id);

      if (item) {
        item.qty = Math.min(item.qty + qty, limit);
        item.book = cartBook(book);
      } else {
        state.items.push({ bookId: book._id, qty: Math.min(qty, limit), book: cartBook(book) });
      }
    },
    setQuantity: (state, action) => {
      const { bookId, qty } = action.payload;
      const item = state.items.find((i) => i.bookId === bookId);
      if (item) {
        item.qty = Math.max(1, Math.min(qty, item.book.stock, MAX_QTY));
      }
    },
    removeItem: (state, action) => {
      state.items = state.items.filter((i) => i.bookId !== action.payload);
    },
    clearCart: () => emptyCart,
    setCoupon: (state, action) => {
      state.coupon = action.payload;
    },
    // fresh = { bookId: bookFromServer | null } , null = the book was deleted
    syncCart: (state, action) => {
      const fresh = action.payload;
      state.items = state.items
        .filter((i) => fresh[i.bookId] !== null)
        .map((i) => {
          const book = fresh[i.bookId];
          if (!book) return i;
          return {
            ...i,
            qty: Math.max(1, Math.min(i.qty, book.stock || 1)),
            book: cartBook(book),
          };
        });
    },
  },
});

export const { addItem, setQuantity, removeItem, clearCart, setCoupon, syncCart } =
  cartSlice.actions;

export const selectCartCount = (state) =>
  state.cart.items.reduce((sum, item) => sum + item.qty, 0);

export const selectCartSubtotal = (state) =>
  Math.round(
    state.cart.items.reduce((sum, item) => sum + item.qty * item.book.finalPrice, 0) * 100,
  ) / 100;

export default cartSlice.reducer;
