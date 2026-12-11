import { Skeleton } from "@/components/ui/skeleton";
import { money } from "@/lib/utils";

// price box used in the cart and at checkout
// quote = price calculated by the server (null = not known yet)
const OrderSummary = ({ quote, subtotal, isLoading }) => {
  const prices = quote || { itemsTotal: subtotal, discount: 0, shippingFee: null, tax: 0, total: subtotal };

  return (
    <dl className="space-y-2 text-sm">
      <div className="flex justify-between">
        <dt>Subtotal</dt>
        <dd>{money(prices.itemsTotal)}</dd>
      </div>

      {prices.discount > 0 && (
        <div className="flex justify-between text-success">
          <dt>Discount {quote?.couponCode && `(${quote.couponCode})`}</dt>
          <dd>-{money(prices.discount)}</dd>
        </div>
      )}

      <div className="flex justify-between">
        <dt>Shipping</dt>
        <dd>
          {prices.shippingFee === null ? (
            "Calculated at checkout"
          ) : prices.shippingFee === 0 ? (
            <span className="text-success">Free</span>
          ) : (
            money(prices.shippingFee)
          )}
        </dd>
      </div>

      {prices.tax > 0 && (
        <div className="flex justify-between">
          <dt>Tax</dt>
          <dd>{money(prices.tax)}</dd>
        </div>
      )}

      <div className="flex justify-between border-t border-border pt-3 text-lg font-bold">
        <dt>Total</dt>
        <dd>{isLoading ? <Skeleton className="h-6 w-20" /> : prices.shippingFee === null ? `${money(prices.total)}+` : money(prices.total)}</dd>
      </div>

      {quote && quote.shippingFee > 0 && quote.freeShippingOver && (
        <p className="text-xs text-muted-foreground">
          Add {money(Math.max(0, quote.freeShippingOver - (quote.itemsTotal - quote.discount)))} more for free shipping.
        </p>
      )}
    </dl>
  );
};

export default OrderSummary;
