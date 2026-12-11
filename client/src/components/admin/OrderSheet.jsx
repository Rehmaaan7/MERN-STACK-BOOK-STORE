import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { SheetBody, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/loaders";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useUpdateOrderMutation } from "@/features/api/orderApi";
import { notify } from "@/lib/notify";
import { formatDate, money } from "@/lib/utils";

const statuses = ["pending", "processing", "shipped", "delivered", "cancelled"];
const paymentStatuses = ["pending", "paid", "refunded"];

// the details of one order, where the admin changes the status
const OrderSheet = ({ order }) => {
  const [updateOrder, { isLoading }] = useUpdateOrderMutation();
  const address = order.shippingAddress;
  const locked = order.status === "cancelled";

  const handleUpdate = async (changes) => {
    try {
      const result = await updateOrder({ id: order._id, ...changes }).unwrap();
      notify.success(result.message, `order ${order.orderNumber}`);
    } catch (error) {
      notify.error(error);
    }
  };

  return (
    <>
      <SheetHeader>
        <SheetTitle>Order #{order.orderNumber}</SheetTitle>
        <SheetDescription>
          {formatDate(order.createdAt, true)} · {order.user?.fullName} ({order.user?.email})
        </SheetDescription>
      </SheetHeader>

      <SheetBody className="space-y-5">
        <div className="flex flex-wrap items-end gap-4">
          <label className="space-y-1 text-sm">
            <span className="flex items-center gap-2 font-medium">Status {isLoading && <Spinner />}</span>
            <Select className="w-40 capitalize" disabled={isLoading || locked} value={order.status} onChange={(event) => handleUpdate({ status: event.target.value })}>
              {statuses.map((status) => <option key={status}>{status}</option>)}
            </Select>
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium">Payment</span>
            <Select className="w-36 capitalize" disabled={isLoading} value={order.paymentStatus} onChange={(event) => handleUpdate({ paymentStatus: event.target.value })}>
              {paymentStatuses.map((status) => <option key={status}>{status}</option>)}
            </Select>
          </label>
          <Badge variant="outline">{order.paymentMethod === "cod" ? "Cash on delivery" : "Online (demo)"}</Badge>
        </div>
        {locked && <p className="text-xs text-muted-foreground">Cancelled orders can’t be reopened.</p>}

        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent"><TableHead>Item</TableHead><TableHead>Qty</TableHead><TableHead className="text-right">Total</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {order.items.map((item) => (
              <TableRow key={item.book}>
                <TableCell>{item.title}<span className="block text-xs text-muted-foreground">{item.author}</span></TableCell>
                <TableCell>{item.qty}</TableCell>
                <TableCell className="text-right">{money(item.price * item.qty)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <dl className="space-y-1 text-sm">
          <div className="flex justify-between"><dt>Shipping</dt><dd>{money(order.shippingFee)}</dd></div>
          {order.discount > 0 && <div className="flex justify-between"><dt>Discount ({order.couponCode})</dt><dd>-{money(order.discount)}</dd></div>}
          <div className="flex justify-between border-t border-border pt-2 font-bold"><dt>Total</dt><dd>{money(order.total)}</dd></div>
        </dl>

        <div className="rounded-lg bg-muted p-3 text-sm">
          <b>Ship to:</b> {address.fullName}, {address.phone}<br />
          {address.line1}{address.line2 && `, ${address.line2}`}, {address.city}{address.state && `, ${address.state}`} {address.postalCode}, {address.country}
          {order.note && <><br /><b>Note:</b> {order.note}</>}
        </div>
      </SheetBody>
    </>
  );
};

export default OrderSheet;
