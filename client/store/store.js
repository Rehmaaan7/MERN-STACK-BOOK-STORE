import { configureStore } from "@reduxjs/toolkit";
import rootReducer from "./rootReducer";
import { userApi } from "@/features/api/userApi";
import { bookApi } from "@/features/api/bookApi";
import { reviewApi } from "@/features/api/reviewApi";
import { orderApi } from "@/features/api/orderApi";
import { couponApi } from "@/features/api/couponApi";
import { messageApi } from "@/features/api/messageApi";
import { subscriberApi } from "@/features/api/subscriberApi";
import { statsApi } from "@/features/api/statsApi";
import { loadCart, saveCart } from "@/features/cartSlice";

export const store = configureStore({
  reducer: rootReducer,
  // the cart is kept in the browser, so it is still there after a refresh
  preloadedState: { cart: loadCart() },
  middleware: (defaultMiddleware) =>
    defaultMiddleware().concat(
      userApi.middleware,
      bookApi.middleware,
      reviewApi.middleware,
      orderApi.middleware,
      couponApi.middleware,
      messageApi.middleware,
      subscriberApi.middleware,
      statsApi.middleware,
    ),
});

// save the cart every time it changes
let lastCart = store.getState().cart;
store.subscribe(() => {
  const cart = store.getState().cart;
  if (cart !== lastCart) {
    lastCart = cart;
    saveCart(cart);
  }
});
