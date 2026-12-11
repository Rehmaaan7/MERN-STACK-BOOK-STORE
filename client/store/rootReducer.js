import { combineReducers } from "@reduxjs/toolkit";
import authReducer from "@/features/authSlice";
import cartReducer from "@/features/cartSlice";
import { userApi } from "@/features/api/userApi";
import { bookApi } from "@/features/api/bookApi";
import { reviewApi } from "@/features/api/reviewApi";
import { orderApi } from "@/features/api/orderApi";
import { couponApi } from "@/features/api/couponApi";
import { messageApi } from "@/features/api/messageApi";
import { subscriberApi } from "@/features/api/subscriberApi";
import { statsApi } from "@/features/api/statsApi";

const rootReducer = combineReducers({
  [userApi.reducerPath]: userApi.reducer,
  [bookApi.reducerPath]: bookApi.reducer,
  [reviewApi.reducerPath]: reviewApi.reducer,
  [orderApi.reducerPath]: orderApi.reducer,
  [couponApi.reducerPath]: couponApi.reducer,
  [messageApi.reducerPath]: messageApi.reducer,
  [subscriberApi.reducerPath]: subscriberApi.reducer,
  [statsApi.reducerPath]: statsApi.reducer,
  auth: authReducer,
  cart: cartReducer,
});

export default rootReducer;
