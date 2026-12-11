import { useEffect, useState } from "react";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import { useGetQuoteMutation } from "@/features/api/orderApi";
import { getErrorMessage, notify } from "@/lib/notify";

// asks the server for the real price (shipping, discount, total) every time the cart or coupon changes
export const useQuote = () => {
  const { items, coupon, applyCoupon } = useCart();
  const { isAuthenticated } = useAuth();
  const [getQuote, { isLoading }] = useGetQuoteMutation();
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState("");

  const key = JSON.stringify(items.map((item) => [item.bookId, item.qty])) + coupon;

  const active = isAuthenticated && items.length > 0;

  useEffect(() => {
    if (!active) return;

    let current = true;
    getQuote({
      items: items.map((item) => ({ bookId: item.bookId, qty: item.qty })),
      couponCode: coupon,
    })
      .unwrap()
      .then((result) => {
        if (!current) return;
        setQuote(result);
        setError("");
      })
      .catch((err) => {
        if (!current) return;
        const message = getErrorMessage(err);
        setError(message);
        // a bad coupon is removed, so the rest of the order can still go on
        if (/coupon/i.test(message)) {
          applyCoupon("");
          notify.error(err);
        }
      });

    return () => {
      current = false;
    };
  }, [key, active]); // eslint-disable-line react-hooks/exhaustive-deps

  // no quote when the cart is empty or nobody is logged in
  return { quote: active ? quote : null, isLoading, error: active ? error : "" };
};
