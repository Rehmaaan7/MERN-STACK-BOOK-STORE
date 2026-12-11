import DashboardHeader from "@/components/dashboard/DashboardHeader";
import ListSkeleton from "@/components/skeletons/ListSkeleton";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { useGetSellerOrdersQuery } from "@/features/api/orderApi";
import { formatDate, money, statusVariant } from "@/lib/utils";

// orders that contain this seller's books. The seller sees what to ship, the admin changes the status.
const Orders = () => {
  const { data, isLoading, isError, refetch } = useGetSellerOrdersQuery();
  const orders = data?.orders || [];

  return (
    <>
      <DashboardHeader title="Orders for my books" subtitle={`${orders.length} orders`} />

      {isLoading ? (
        <ListSkeleton count={3} className="h-36" />
      ) : isError ? (
        <EmptyState icon="🔌" title="Can't load orders" onRetry={refetch} />
      ) : orders.length === 0 ? (
        <EmptyState icon="📦" title="No orders yet" text="They will appear here when customers buy your books." />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const address = order.shippingAddress;
            return (
              <div key={order._id} className="rounded-xl border border-border bg-background p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3 text-sm">
                  <div>
                    <b>#{order.orderNumber}</b>
                    <span className="ml-3 text-muted-foreground">{formatDate(order.createdAt, true)} · {order.customer}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={statusVariant[order.status]} className="capitalize">{order.status}</Badge>
                    <b>{money(order.myTotal)}</b>
                  </div>
                </div>
                <ul className="mt-3 space-y-1 text-sm">
                  {order.items.map((item) => (
                    <li key={item.book} className="flex justify-between"><span>{item.title} × {item.qty}</span><span>{money(item.price * item.qty)}</span></li>
                  ))}
                </ul>
                <p className="mt-3 rounded-lg bg-muted p-3 text-sm">
                  <b>Ship to:</b> {address.fullName}, {address.phone} — {address.line1}{address.line2 && `, ${address.line2}`}, {address.city} {address.postalCode}, {address.country}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
};

export default Orders;
