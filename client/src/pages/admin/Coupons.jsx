import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import CouponForm from "@/components/admin/CouponForm";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import TableSkeleton from "@/components/skeletons/TableSkeleton";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  useDeleteCouponMutation,
  useGetAllCouponsQuery,
  useUpdateCouponMutation,
} from "@/features/api/couponApi";
import { notify } from "@/lib/notify";
import { formatDate } from "@/lib/utils";

const Coupons = () => {
  const [showForm, setShowForm] = useState(false);
  const { data, isLoading, isError, refetch } = useGetAllCouponsQuery();
  const [updateCoupon] = useUpdateCouponMutation();
  const [deleteCoupon] = useDeleteCouponMutation();
  const coupons = data?.coupons || [];

  const handleToggle = async (coupon) => {
    try {
      await updateCoupon({ id: coupon._id, active: !coupon.active }).unwrap();
      notify.success(coupon.active ? "coupon turned off" : "coupon turned on", coupon.code);
    } catch (error) {
      notify.error(error);
    }
  };

  const handleDelete = (coupon) =>
    notify.confirm({
      title: `Delete coupon ${coupon.code}?`,
      onConfirm: async () => {
        const result = await deleteCoupon(coupon._id).unwrap();
        notify.success(result.message);
      },
    });

  return (
    <>
      <DashboardHeader title="Coupons" subtitle={`${coupons.length} coupons`}>
        <Button size="sm" onClick={() => setShowForm(true)}><Plus /> New coupon</Button>
      </DashboardHeader>

      {showForm && <CouponForm close={() => setShowForm(false)} />}

      {isLoading ? (
        <TableSkeleton rows={4} columns={6} />
      ) : isError ? (
        <EmptyState icon="🔌" title="Can't load coupons" onRetry={refetch} />
      ) : (
        <div className="rounded-xl border border-border bg-background">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Code</TableHead><TableHead>Discount</TableHead><TableHead>Min order</TableHead>
                <TableHead>Used</TableHead><TableHead>Expires</TableHead><TableHead>Active</TableHead><TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {coupons.map((coupon) => (
                <TableRow key={coupon._id}>
                  <TableCell><b>{coupon.code}</b><span className="block text-xs text-muted-foreground">{coupon.description}</span></TableCell>
                  <TableCell>
                    {coupon.type === "percent" ? `${coupon.value}%${coupon.maxDiscount ? ` (max $${coupon.maxDiscount})` : ""}` : `$${coupon.value}`}
                  </TableCell>
                  <TableCell>{coupon.minOrder ? `$${coupon.minOrder}` : "—"}</TableCell>
                  <TableCell>{coupon.usedCount}{coupon.usageLimit ? ` / ${coupon.usageLimit}` : ""}</TableCell>
                  <TableCell>{coupon.expiresAt ? formatDate(coupon.expiresAt) : "Never"}</TableCell>
                  <TableCell><Switch checked={coupon.active} onCheckedChange={() => handleToggle(coupon)} aria-label="Active" /></TableCell>
                  <TableCell><Button variant="destructive" size="icon-xs" onClick={() => handleDelete(coupon)} aria-label="Delete"><Trash2 /></Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {coupons.length === 0 && <p className="py-10 text-center text-muted-foreground">No coupons yet</p>}
        </div>
      )}
    </>
  );
};

export default Coupons;
