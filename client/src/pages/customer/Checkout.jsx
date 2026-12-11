import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Banknote, CreditCard, MapPin } from "lucide-react";
import BookCover from "@/components/public/BookCover";
import OrderSummary from "@/components/public/OrderSummary";
import PageTitle from "@/components/public/PageTitle";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/loaders";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { useQuote } from "@/hooks/useQuote";
import { usePlaceOrderMutation } from "@/features/api/orderApi";
import { useUpdateProfileMutation } from "@/features/api/userApi";
import { notify } from "@/lib/notify";
import { cn, money } from "@/lib/utils";

const emptyAddress = { fullName: "", phone: "", line1: "", line2: "", city: "", state: "", postalCode: "", country: "Pakistan" };

const radioCard = (active) =>
  cn("cursor-pointer rounded-xl border p-4 text-sm", active ? "border-primary bg-primary/5" : "border-border");

const Checkout = () => {
  const { user } = useAuth();
  const { items, clear, subtotal, coupon } = useCart();
  const navigate = useNavigate();
  const { quote, isLoading: quoteLoading, error } = useQuote();
  const [placeOrder, { isLoading: placing }] = usePlaceOrderMutation();
  const [updateProfile] = useUpdateProfileMutation();

  const saved = user.addresses || [];
  const [selected, setSelected] = useState((saved.find((a) => a.isDefault) || saved[0])?._id || "new");
  const [address, setAddress] = useState({ ...emptyAddress, fullName: user.fullName, phone: user.phone || "" });
  const [saveAddress, setSaveAddress] = useState(true);
  const [payment, setPayment] = useState("cod");
  const [note, setNote] = useState("");
  const [done, setDone] = useState(false);

  if (items.length === 0 && !done) {
    return <Navigate to="/cart" replace />;
  }

  const handleAddress = (event) => setAddress({ ...address, [event.target.name]: event.target.value });
  const shipping = selected === "new" ? address : saved.find((a) => a._id === selected);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!shipping) {
      notify.error({ message: "please choose a shipping address" });
      return;
    }

    // send only the address fields the server needs
    const { _id, isDefault, label, ...cleanAddress } = shipping; // eslint-disable-line no-unused-vars

    try {
      const result = await placeOrder({
        items: items.map((item) => ({ bookId: item.bookId, qty: item.qty })),
        shippingAddress: cleanAddress,
        paymentMethod: payment,
        couponCode: coupon,
        note,
      }).unwrap();

      // remember the new address for next time
      if (selected === "new" && saveAddress && saved.length < 10) {
        updateProfile({ addresses: [...saved, { ...cleanAddress, label: "Home", isDefault: saved.length === 0 }] });
      }

      setDone(true);
      clear();
      notify.success("order placed! 🎉", `order ${result.order.orderNumber}`);
      navigate(`/orders/${result.order._id}?placed=1`, { replace: true });
    } catch (err) {
      notify.error(err);
    }
  };

  return (
    <>
      <PageTitle title="Checkout" subtitle="Almost there — just a few details." />

      <form onSubmit={handleSubmit} className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[1fr_400px]">
        <div className="space-y-8">
          <section>
            <h2 className="mb-3 flex items-center gap-2 text-xl font-bold"><MapPin size={20} className="text-primary" /> Shipping address</h2>

            {saved.length > 0 && (
              <div className="mb-4 grid gap-3 sm:grid-cols-2">
                {saved.map((item) => (
                  <label key={item._id} className={radioCard(selected === item._id)}>
                    <input type="radio" className="mr-2 accent-primary" name="address" checked={selected === item._id} onChange={() => setSelected(item._id)} />
                    <b>{item.label || "Address"}</b>
                    <p className="mt-1 text-muted-foreground">
                      {item.fullName} · {item.phone}<br />
                      {item.line1}{item.line2 && `, ${item.line2}`}<br />
                      {item.city}{item.state && `, ${item.state}`} {item.postalCode}, {item.country}
                    </p>
                  </label>
                ))}
                <label className={radioCard(selected === "new")}>
                  <input type="radio" className="mr-2 accent-primary" name="address" checked={selected === "new"} onChange={() => setSelected("new")} />
                  <b>Use a new address</b>
                </label>
              </div>
            )}

            {selected === "new" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <Input required name="fullName" placeholder="Full name *" value={address.fullName} onChange={handleAddress} autoComplete="name" />
                <Input required name="phone" placeholder="Phone *" value={address.phone} onChange={handleAddress} autoComplete="tel" />
                <Input required name="line1" placeholder="Address line 1 *" value={address.line1} onChange={handleAddress} className="sm:col-span-2" autoComplete="address-line1" />
                <Input name="line2" placeholder="Address line 2 (optional)" value={address.line2} onChange={handleAddress} className="sm:col-span-2" />
                <Input required name="city" placeholder="City *" value={address.city} onChange={handleAddress} autoComplete="address-level2" />
                <Input name="state" placeholder="State / Province" value={address.state} onChange={handleAddress} />
                <Input required name="postalCode" placeholder="Postal code *" value={address.postalCode} onChange={handleAddress} autoComplete="postal-code" />
                <Input required name="country" placeholder="Country *" value={address.country} onChange={handleAddress} autoComplete="country-name" />
                <label className="flex items-center gap-2 text-sm sm:col-span-2">
                  <Checkbox checked={saveAddress} onChange={(event) => setSaveAddress(event.target.checked)} /> Save this address for next time
                </label>
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-3 flex items-center gap-2 text-xl font-bold"><CreditCard size={20} className="text-primary" /> Payment method</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ["cod", Banknote, "Cash on delivery", "Pay when your books arrive."],
                ["online", CreditCard, "Pay online (demo)", "Simulated payment — no real charge is made."],
              ].map(([value, Icon, title, text]) => (
                <label key={value} className={cn("flex gap-3", radioCard(payment === value))}>
                  <input type="radio" className="mt-1 accent-primary" name="payment" checked={payment === value} onChange={() => setPayment(value)} />
                  <div>
                    <p className="flex items-center gap-2 font-semibold"><Icon size={16} /> {title}</p>
                    <p className="text-muted-foreground">{text}</p>
                  </div>
                </label>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold">Order note <span className="text-sm font-normal text-muted-foreground">(optional)</span></h2>
            <Textarea rows={2} maxLength={500} placeholder="Delivery instructions, gift message..." value={note} onChange={(event) => setNote(event.target.value)} />
          </section>
        </div>

        <aside className="h-fit space-y-4 rounded-xl border border-border bg-muted/50 p-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold">Your order</h2>
          <ul className="max-h-64 space-y-3 overflow-y-auto pr-1">
            {items.map((item) => (
              <li key={item.bookId} className="flex items-center gap-3 text-sm">
                <div className="w-10 shrink-0"><BookCover book={item.book} /></div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{item.book.title}</p>
                  <p className="text-muted-foreground">Qty {item.qty}</p>
                </div>
                <span className="font-semibold">{item.book.finalPrice === 0 ? "Free" : money(item.book.finalPrice * item.qty)}</span>
              </li>
            ))}
          </ul>

          <OrderSummary quote={quote} subtotal={subtotal} isLoading={quoteLoading} />

          {error && (
            <div role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error} <Link to="/cart" className="underline">Back to cart</Link>
            </div>
          )}

          <Button className="w-full" disabled={placing || quoteLoading || !!error || !quote}>
            {placing ? <Spinner /> : `Place order · ${quote ? money(quote.total) : "..."}`}
          </Button>
          <p className="text-center text-xs text-muted-foreground">By placing your order you agree to our terms of sale.</p>
        </aside>
      </form>
    </>
  );
};

export default Checkout;
