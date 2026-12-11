import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Minus, Plus, Tag, Trash2, X } from "lucide-react";
import BookCover from "@/components/public/BookCover";
import OrderSummary from "@/components/public/OrderSummary";
import PageTitle from "@/components/public/PageTitle";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/loaders";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { useQuote } from "@/hooks/useQuote";
import { bookApi } from "@/features/api/bookApi";
import { useValidateCouponMutation } from "@/features/api/couponApi";
import { notify } from "@/lib/notify";
import { money } from "@/lib/utils";

const Cart = () => {
  const { items, setQty, remove, clear, subtotal, coupon, applyCoupon, sync } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { quote, isLoading: quoteLoading, error } = useQuote();
  const [validateCoupon, { isLoading: checkingCoupon }] = useValidateCouponMutation();
  const [code, setCode] = useState("");

  // when the cart opens, take the latest price and stock from the server
  useEffect(() => {
    if (items.length === 0) return;

    const refresh = async () => {
      const fresh = {};
      for (const item of items) {
        const request = dispatch(bookApi.endpoints.getSingleBook.initiate(item.book.slug, { forceRefetch: true }));
        const result = await request;
        request.unsubscribe();
        if (result.data?.book) fresh[item.bookId] = result.data.book;
        else if (result.error?.status === 404) fresh[item.bookId] = null;
      }
      sync(fresh);
    };
    refresh();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleApplyCoupon = async (event) => {
    event.preventDefault();
    if (!isAuthenticated) {
      notify.info("log in to use a coupon");
      return;
    }
    try {
      const result = await validateCoupon({ code, subtotal }).unwrap();
      applyCoupon(result.code);
      setCode("");
      notify.success("coupon applied", `you save ${money(result.discount)}`);
    } catch (err) {
      notify.error(err);
    }
  };

  const handleClear = () =>
    notify.confirm({
      title: "Empty your cart?",
      description: "all books will be removed from the cart",
      confirmLabel: "Empty cart",
      onConfirm: () => clear(),
    });

  const handleCheckout = () =>
    isAuthenticated ? navigate("/checkout") : navigate("/login", { state: { from: "/checkout" } });

  if (items.length === 0) {
    return <EmptyState icon="🛒" title="Your cart is empty" text="Looks like you haven't added any books yet." actionLabel="Start shopping" to="/books" />;
  }

  const blockingError = error && !/coupon/i.test(error);

  return (
    <>
      <PageTitle title="Shopping cart" subtitle={`${items.length} ${items.length === 1 ? "item" : "items"}`}>
        <Button variant="destructive" size="sm" onClick={handleClear}>
          Clear cart
        </Button>
      </PageTitle>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[1fr_380px]">
        <ul className="space-y-4">
          {items.map((item) => (
            <li key={item.bookId} className="flex gap-4 rounded-xl border border-border p-4">
              <Link to={`/books/${item.book.slug}`} className="w-20 shrink-0 sm:w-24">
                <BookCover book={item.book} />
              </Link>

              <div className="flex flex-1 flex-col">
                <div className="flex justify-between gap-2">
                  <div>
                    <Link to={`/books/${item.book.slug}`} className="font-semibold hover:text-primary">{item.book.title}</Link>
                    <p className="text-sm text-muted-foreground">{item.book.author}</p>
                  </div>
                  <Button variant="destructive" size="icon-sm" className="rounded-full" onClick={() => remove(item.bookId)} aria-label="Remove">
                    <Trash2 />
                  </Button>
                </div>

                <div className="mt-auto flex items-center justify-between pt-3">
                  <div className="flex items-center rounded-lg border border-border">
                    <Button variant="ghost" size="icon-xs" onClick={() => setQty(item.bookId, item.qty - 1)} disabled={item.qty <= 1} aria-label="Decrease">
                      <Minus />
                    </Button>
                    <span className="grid w-10 place-items-center text-sm font-semibold">{item.qty}</span>
                    <Button variant="ghost" size="icon-xs" onClick={() => setQty(item.bookId, item.qty + 1)} disabled={item.qty >= Math.min(item.book.stock, 20)} aria-label="Increase">
                      <Plus />
                    </Button>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{item.book.finalPrice === 0 ? "Free" : money(item.book.finalPrice * item.qty)}</p>
                    {item.qty > 1 && item.book.finalPrice > 0 && (
                      <p className="text-xs text-muted-foreground">{money(item.book.finalPrice)} each</p>
                    )}
                  </div>
                </div>
              </div>
            </li>
          ))}
          <Link to="/books" className="inline-block text-sm text-primary hover:underline">← Continue shopping</Link>
        </ul>

        <aside className="h-fit space-y-5 rounded-xl border border-border bg-muted/50 p-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold">Order summary</h2>

          {coupon ? (
            <div className="flex items-center justify-between rounded-lg bg-success/15 px-3 py-2 text-sm">
              <span className="flex items-center gap-2 font-medium text-success"><Tag size={14} /> {coupon} applied</span>
              <button onClick={() => applyCoupon("")} aria-label="Remove coupon"><X size={14} /></button>
            </div>
          ) : (
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <Input value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} placeholder="Coupon code" aria-label="Coupon code" className="h-8" />
              <Button size="sm" variant="secondary" disabled={!code || checkingCoupon}>
                {checkingCoupon ? <Spinner /> : "Apply"}
              </Button>
            </form>
          )}

          <OrderSummary quote={quote} subtotal={subtotal} isLoading={quoteLoading} />

          {blockingError && (
            <div role="alert" className="rounded-lg bg-warning/25 px-3 py-2 text-sm">{error}</div>
          )}

          <Button className="w-full" onClick={handleCheckout} disabled={blockingError}>
            {isAuthenticated ? "Proceed to checkout" : "Log in to checkout"}
          </Button>
          <p className="text-center text-xs text-muted-foreground">Try code <b>WELCOME10</b> for 10% off</p>
        </aside>
      </div>
    </>
  );
};

export default Cart;
