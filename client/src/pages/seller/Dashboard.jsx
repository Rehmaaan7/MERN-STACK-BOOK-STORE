import { Link } from "react-router-dom";
import { BookOpen, DollarSign, Package, ShoppingBag } from "lucide-react";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import StatCard from "@/components/dashboard/StatCard";
import StatsSkeleton from "@/components/skeletons/StatsSkeleton";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useGetSellerStatsQuery } from "@/features/api/statsApi";
import { cn, money } from "@/lib/utils";

const Dashboard = () => {
  const { data, isLoading, isError, refetch } = useGetSellerStatsQuery();

  if (isLoading) return <StatsSkeleton />;
  if (isError || !data) return <EmptyState icon="🔌" title="Can't load the dashboard" onRetry={refetch} />;

  const { totals, topBooks, lowStock } = data;

  return (
    <div className="space-y-8">
      <DashboardHeader title="Seller dashboard" subtitle="How your books are doing">
        <Link to="/seller/books" className={cn(buttonVariants({ size: "sm" }))}>Manage my books</Link>
      </DashboardHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={DollarSign} label="Earnings" value={money(totals.revenue)} color="bg-success/15 text-success" />
        <StatCard icon={ShoppingBag} label="Units sold" value={totals.unitsSold} color="bg-info/15 text-info" />
        <StatCard icon={Package} label="Orders" value={totals.orders} to="/seller/orders" color="bg-warning/25 text-foreground" />
        <StatCard icon={BookOpen} label="My books" value={totals.books} to="/seller/books" color="bg-primary/15 text-primary" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-background p-5">
          <h2 className="mb-3 font-bold">Best-selling books</h2>
          <ol className="space-y-2 text-sm">
            {topBooks.map((book, index) => (
              <li key={book._id} className="flex justify-between gap-2"><span className="truncate">{index + 1}. {book.title}</span><b>{book.soldCount} sold</b></li>
            ))}
            {topBooks.length === 0 && <li className="text-muted-foreground">Add your first book to get started.</li>}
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
            {lowStock.length === 0 && <li className="text-muted-foreground">All your books are well stocked.</li>}
          </ul>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
