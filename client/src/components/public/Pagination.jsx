import { Button } from "@/components/ui/button";

const Pagination = ({ page, pages, onChange }) => {
  if (pages <= 1) return null;

  // first, last and the pages around the current one
  const numbers = [];
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1) numbers.push(i);
  }
  const items = numbers.flatMap((number, index) =>
    index > 0 && number - numbers[index - 1] > 1 ? ["gap" + number, number] : [number],
  );

  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-1">
      <Button variant="outline" size="sm" disabled={page === 1} onClick={() => onChange(page - 1)}>
        Previous
      </Button>
      {items.map((item) =>
        typeof item === "string" ? (
          <span key={item} className="px-1 text-muted-foreground">...</span>
        ) : (
          <Button
            key={item}
            size="sm"
            variant={item === page ? "default" : "outline"}
            onClick={() => onChange(item)}
          >
            {item}
          </Button>
        ),
      )}
      <Button variant="outline" size="sm" disabled={page === pages} onClick={() => onChange(page + 1)}>
        Next
      </Button>
    </div>
  );
};

export default Pagination;
