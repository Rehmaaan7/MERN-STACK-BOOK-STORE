import { useEffect, useState } from "react";
import { Eye } from "lucide-react";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import OrderSheet from "@/components/admin/OrderSheet";
import Pagination from "@/components/public/Pagination";
import TableSkeleton from "@/components/skeletons/TableSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useGetAllOrdersQuery } from "@/features/api/orderApi";
import { formatDate, money, statusVariant } from "@/lib/utils";

const statuses = ["all", "pending", "processing", "shipped", "delivered", "cancelled"];

const Orders = () => {
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, isLoading, isFetching, isError, refetch } = useGetAllOrdersQuery({ status, q: query, page });
  const orders = data?.orders || [];
  // the open order is read from the list, so it updates by itself after a change
  const openOrder = orders.find((order) => order._id === openId);

  return (
    <>
      <DashboardHeader title="Orders" subtitle={`${data?.total ?? 0} orders`}>
        <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search order number..." className="h-8 w-52" />
      </DashboardHeader>

      <div className="mb-4 flex flex-wrap gap-2">
        {statuses.map((item) => (
          <Button key={item} size="xs" className="capitalize" variant={status === item ? "default" : "outline"} onClick={() => { setStatus(item); setPage(1); }}>
            {item}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <TableSkeleton rows={6} columns={6} />
      ) : isError ? (
        <EmptyState icon="🔌" title="Can't load orders" onRetry={refetch} />
      ) : (
        <div className={`rounded-xl border border-border bg-background transition-opacity ${isFetching ? "opacity-60" : ""}`}>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Order</TableHead><TableHead>Customer</TableHead><TableHead>Date</TableHead><TableHead>Items</TableHead>
                <TableHead>Total</TableHead><TableHead>Payment</TableHead><TableHead>Status</TableHead><TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order._id}>
                  <TableCell className="font-semibold">{order.orderNumber}</TableCell>
                  <TableCell>{order.user?.fullName || "—"}</TableCell>
                  <TableCell className="whitespace-nowrap">{formatDate(order.createdAt)}</TableCell>
                  <TableCell>{order.items.reduce((sum, item) => sum + item.qty, 0)}</TableCell>
                  <TableCell>{money(order.total)}</TableCell>
                  <TableCell><Badge variant={statusVariant[order.paymentStatus]} className="capitalize">{order.paymentStatus}</Badge></TableCell>
                  <TableCell><Badge variant={statusVariant[order.status]} className="capitalize">{order.status}</Badge></TableCell>
                  <TableCell><Button variant="ghost" size="icon-xs" onClick={() => setOpenId(order._id)} aria-label="View"><Eye /></Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {orders.length === 0 && <p className="py-10 text-center text-muted-foreground">No orders</p>}
        </div>
      )}

      <Pagination page={data?.page || 1} pages={data?.pages || 1} onChange={setPage} />

      <Sheet open={!!openOrder} onOpenChange={(open) => !open && setOpenId(null)}>
        {({ close }) => (
          <SheetContent close={close} className="max-w-xl">
            {openOrder && <OrderSheet order={openOrder} />}
          </SheetContent>
        )}
      </Sheet>
    </>
  );
};

export default Orders;
