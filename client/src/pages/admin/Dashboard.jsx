import { Link } from "react-router-dom";
import { BookOpen, DollarSign, Mail, Package, Users } from "lucide-react";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import StatCard from "@/components/dashboard/StatCard";
import StatsSkeleton from "@/components/skeletons/StatsSkeleton";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useGetAdminStatsQuery } from "@/features/api/statsApi";
import { formatDate, money, statusVariant } from "@/lib/utils";

const statuses = ["pending", "processing", "shipped", "delivered", "cancelled"];

const Dashboard = () => {
  const { data, isLoading, isError, refetch } = useGetAdminStatsQuery();

  if (isLoading) return <StatsSkeleton />;
  if (isError || !data) return <EmptyState icon="🔌" title="Can't load the dashboard" onRetry={refetch} />;

  const { totals, byStatus, series, topBooks, lowStock, recentOrders } = data;
  const maxRevenue = Math.max(1, ...series.map((day) => day.revenue));

  return (
    <div className="space-y-8">
      <DashboardHeader title="Dashboard" subtitle="How the store is doing" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={DollarSign} label="Revenue" value={money(totals.revenue)} to="/admin/orders" color="bg-success/15 text-success" />
        <StatCard icon={Package} label="Orders" value={totals.orders} to="/admin/orders" color="bg-info/15 text-info" />
        <StatCard icon={BookOpen} label="Books" value={totals.books} to="/admin/books" color="bg-primary/15 text-primary" />
        <StatCard icon={Users} label="Users" value={totals.users} to="/admin/users" color="bg-warning/25 text-foreground" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <section className="rounded-xl border border-border bg-background p-5">
          <h2 className="mb-4 font-bold">Revenue — last 14 days</h2>
          <div className="flex h-48 items-end gap-1.5">
            {series.map((day) => (
              <div key={day.date} className="group flex h-full flex-1 flex-col items-center justify-end" title={`${day.date}: ${money(day.revenue)} (${day.orders} orders)`}>
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="w-full rounded-t bg-primary/80 transition group-hover:bg-primary"
                    style={{ height: `${Math.max((day.revenue / maxRevenue) * 100, day.revenue ? 4 : 1)}%`, minHeight: 2 }}
                  />
                </div>
                <span className="mt-1 text-[0.6rem] text-muted-foreground">{day.date.slice(8)}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-border bg-background p-5">
          <h2 className="mb-4 font-bold">Orders by status</h2>
          <ul className="space-y-3">
            {statuses.map((status) => (
              <li key={status} className="flex items-center justify-between text-sm">
                <Badge variant={statusVariant[status]} className="capitalize">{status}</Badge>
                <b>{byStatus[status] || 0}</b>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex items-center gap-2 border-t border-border pt-3 text-sm">
            <Mail size={14} /> {totals.unreadMessages} unread messages · {totals.subscribers} subscribers
          </p>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-xl border border-border bg-background p-5 lg:col-span-2">
          <h2 className="mb-3 font-bold">Recent orders</h2>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Order</TableHead><TableHead>Customer</TableHead><TableHead>Date</TableHead><TableHead>Total</TableHead><TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentOrders.map((order) => (
                <TableRow key={order._id}>
                  <TableCell><Link className="text-primary hover:underline" to="/admin/orders">{order.orderNumber}</Link></TableCell>
                  <TableCell>{order.user?.fullName || "—"}</TableCell>
                  <TableCell>{formatDate(order.createdAt)}</TableCell>
                  <TableCell>{money(order.total)}</TableCell>
                  <TableCell><Badge variant={statusVariant[order.status]} className="capitalize">{order.status}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {recentOrders.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">No orders yet</p>}
        </section>

        <div className="space-y-6">
          <section className="rounded-xl border border-border bg-background p-5">
            <h2 className="mb-3 font-bold">Top sellers</h2>
            <ol className="space-y-2 text-sm">
              {topBooks.map((book, index) => (
                <li key={book._id} className="flex justify-between gap-2"><span className="truncate">{index + 1}. {book.title}</span><b>{book.soldCount}</b></li>
              ))}
              {topBooks.length === 0 && <li className="text-muted-foreground">No sales yet</li>}
            </ol>
          </section>
          <section className="rounded-xl border border-border bg-background p-5">
            <h2 className="mb-3 font-bold">Low stock ⚠️</h2>
            <ul className="space-y-2 text-sm">
              {lowStock.map((book) => (
                <li key={book._id} className="flex justify-between gap-2">
                  <span className="truncate">{book.title}</span>
                  <Badge variant={book.stock === 0 ? "destructive" : "warning"}>{book.stock} left</Badge>
                </li>
              ))}
              {lowStock.length === 0 && <li className="text-muted-foreground">All good</li>}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
