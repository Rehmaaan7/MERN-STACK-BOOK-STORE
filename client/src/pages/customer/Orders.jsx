import { Link } from "react-router-dom";
import BookCover from "@/components/public/BookCover";
import PageTitle from "@/components/public/PageTitle";
import ListSkeleton from "@/components/skeletons/ListSkeleton";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useGetMyOrdersQuery } from "@/features/api/orderApi";
import { cn, formatDate, money, statusVariant } from "@/lib/utils";

const Orders = () => {
  const { data, isLoading, isError, refetch } = useGetMyOrdersQuery();
  const orders = data?.orders || [];

  return (
    <>
      <PageTitle title="My orders" subtitle="Track and manage your purchases" />

      <div className="mx-auto max-w-4xl px-4 py-8">
        {isLoading ? (
          <ListSkeleton count={3} className="h-32" />
        ) : isError ? (
          <EmptyState icon="🔌" title="Can't load your orders" onRetry={refetch} />
        ) : orders.length === 0 ? (
          <EmptyState icon="📦" title="No orders yet" text="When you place an order it will show up here." actionLabel="Browse books" to="/books" />
        ) : (
          <ul className="space-y-4">
            {orders.map((order) => (
              <li key={order._id} className="rounded-xl border border-border p-4 transition hover:shadow-md">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3 text-sm">
                  <div>
                    <Link to={`/orders/${order._id}`} className="font-bold hover:text-primary">#{order.orderNumber}</Link>
                    <span className="ml-3 text-muted-foreground">{formatDate(order.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={statusVariant[order.status]} className="capitalize">{order.status}</Badge>
                    <b>{money(order.total)}</b>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-3">
                  <div className="flex -space-x-3">
                    {order.items.slice(0, 4).map((item) => (
                      <div key={item.book} className="w-10 rounded border-2 border-background">
                        <BookCover book={item} />
                      </div>
                    ))}
                  </div>
                  <p className="flex-1 truncate text-sm text-muted-foreground">
                    {order.items.map((item) => `${item.title}${item.qty > 1 ? ` ×${item.qty}` : ""}`).join(", ")}
                  </p>
                  <Link to={`/orders/${order._id}`} className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>View</Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
};

export default Orders;
