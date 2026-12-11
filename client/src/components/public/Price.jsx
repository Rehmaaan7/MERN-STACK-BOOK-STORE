import { cn, money } from "@/lib/utils";

const Price = ({ book, large = false }) => {
  if (book.price === 0) {
    return <span className={cn("font-bold text-success", large ? "text-3xl" : "text-lg")}>Free</span>;
  }

  return (
    <div className="flex items-baseline gap-2">
      <span className={cn("font-bold", large ? "text-3xl" : "text-lg")}>{money(book.finalPrice)}</span>
      {book.discountPercent > 0 && (
        <span className={cn("text-muted-foreground line-through", large ? "text-lg" : "text-sm")}>
          {money(book.price)}
        </span>
      )}
    </div>
  );
};

export default Price;
