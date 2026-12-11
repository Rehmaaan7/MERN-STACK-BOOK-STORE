import { Link, useParams, useSearchParams } from "react-router-dom";
import { Printer } from "lucide-react";
import OrderTimeline from "@/components/customer/OrderTimeline";
import BookCover from "@/components/public/BookCover";
import ListSkeleton from "@/components/skeletons/ListSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Spinner } from "@/components/ui/loaders";
import { useCancelOrderMutation, useGetSingleOrderQuery } from "@/features/api/orderApi";
import { notify } from "@/lib/notify";
import { formatDate, money, statusVariant } from "@/lib/utils";

const OrderDetail = () => {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { data, isLoading, isError } = useGetSingleOrderQuery(id);
  const [cancelOrder, { isLoading: cancelling }] = useCancelOrderMutation();
  const order = data?.order;

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <ListSkeleton count={3} className="h-40" />
      </div>
    );
  }
  if (isError || !order) {
    return <EmptyState icon="📭" title="Order not found" actionLabel="My orders" to="/orders" />;
  }

  const cancelled = order.status === "cancelled";
  const address = order.shippingAddress;
  const cancelledAt = order.statusHistory?.find((item) => item.status === "cancelled")?.at;

  const handleCancel = () =>
    notify.confirm({
      title: "Cancel this order?",
      description: "the books go back to stock",
      confirmLabel: "Cancel order",
      onConfirm: async () => {
        await cancelOrder(id).unwrap();
        notify.success("order cancelled");
      },
    });

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      {params.get("placed") && (
        <div className="mb-8 rounded-2xl bg-success/10 p-8 text-center">
          <div className="text-5xl">🎉</div>
          <h1 className="mt-2 text-3xl font-bold">Thank you for your order!</h1>
          <p className="mt-1 text-muted-foreground">Your order <b>#{order.orderNumber}</b> has been received. We’ll get it ready for you.</p>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/orders" className="text-sm text-primary hover:underline">← All orders</Link>
          <h2 className="text-2xl font-bold">Order #{order.orderNumber}</h2>
          <p className="text-sm text-muted-foreground">Placed on {formatDate(order.createdAt, true)}</p>
        </div>
        <div className="flex items-center gap-2 print:hidden">
          <Badge variant={statusVariant[order.status]} className="px-3 py-1 text-sm capitalize">{order.status}</Badge>
          <Button variant="outline" size="sm" onClick={() => window.print()}><Printer /> Print</Button>
          {["pending", "processing"].includes(order.status) && (
            <Button variant="destructive" size="sm" onClick={handleCancel} disabled={cancelling}>
              {cancelling ? <Spinner /> : "Cancel order"}
            </Button>
          )}
        </div>
      </div>

      {!cancelled && <div className="mt-8"><OrderTimeline order={order} /></div>}
      {cancelled && (
        <div role="alert" className="mt-6 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
          This order was cancelled{cancelledAt && ` on ${formatDate(cancelledAt)}`}.
          {order.paymentStatus === "refunded" && " Your payment will be refunded."}
        </div>
      )}

      <div className="mt-8 grid gap-6 md:grid-cols-[1fr_280px]">
        <ul className="divide-y divide-border rounded-xl border border-border">
          {order.items.map((item) => (
            <li key={item.book} className="flex items-center gap-4 p-4">
              <div className="w-14 shrink-0"><BookCover book={item} /></div>
              <div className="flex-1">
                <p className="font-semibold">{item.title}</p>
                <p className="text-sm text-muted-foreground">{item.author} · Qty {item.qty}</p>
              </div>
              <p className="font-semibold">{item.price === 0 ? "Free" : money(item.price * item.qty)}</p>
            </li>
          ))}
        </ul>

        <div className="space-y-4">
          <div className="rounded-xl border border-border p-4 text-sm">
            <h3 className="mb-2 font-bold">Summary</h3>
            <dl className="space-y-1">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(order.itemsTotal)}</dd></div>
              {order.discount > 0 && (
                <div className="flex justify-between text-success"><dt>Discount {order.couponCode && `(${order.couponCode})`}</dt><dd>-{money(order.discount)}</dd></div>
              )}
              <div className="flex justify-between"><dt>Shipping</dt><dd>{order.shippingFee ? money(order.shippingFee) : "Free"}</dd></div>
              {order.tax > 0 && <div className="flex justify-between"><dt>Tax</dt><dd>{money(order.tax)}</dd></div>}
              <div className="flex justify-between border-t border-border pt-2 text-base font-bold"><dt>Total</dt><dd>{money(order.total)}</dd></div>
            </dl>
            <p className="mt-3 flex items-center justify-between text-muted-foreground">
              {order.paymentMethod === "cod" ? "Cash on delivery" : "Online payment (demo)"}
              <Badge variant={statusVariant[order.paymentStatus]} className="capitalize">{order.paymentStatus}</Badge>
            </p>
          </div>

          <div className="rounded-xl border border-border p-4 text-sm">
            <h3 className="mb-2 font-bold">Shipping to</h3>
            <p className="text-foreground/80">
              {address.fullName}<br />{address.phone}<br />
              {address.line1}{address.line2 && `, ${address.line2}`}<br />
              {address.city}{address.state && `, ${address.state}`} {address.postalCode}<br />
              {address.country}
            </p>
            {order.note && <p className="mt-2 border-t border-border pt-2 text-muted-foreground"><b>Note:</b> {order.note}</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
