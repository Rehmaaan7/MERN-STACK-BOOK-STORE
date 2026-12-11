import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

// the filters on the left of the books page. "get" reads the url, "update" changes it.
const BookFilters = ({ categories = [], get, update, hasFilters, clearAll }) => {
  const [min, setMin] = useState(get("minPrice"));
  const [max, setMax] = useState(get("maxPrice"));

  const categoryButton = (active) =>
    cn(
      "flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-sm hover:bg-muted",
      active && "bg-primary/10 font-semibold text-primary",
    );

  return (
    <aside className="space-y-6">
      <div>
        <h3 className="mb-2 font-semibold">Categories</h3>
        <ul className="space-y-1">
          <li>
            <button onClick={() => update({ category: "" })} className={categoryButton(!get("category"))}>
              All categories
            </button>
          </li>
          {categories.map((category) => (
            <li key={category.name}>
              <button onClick={() => update({ category: category.name })} className={categoryButton(get("category") === category.name)}>
                {category.name}
                <span className="text-xs text-muted-foreground">{category.count}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="mb-2 font-semibold">Price range</h3>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            update({ minPrice: min, maxPrice: max, free: "" });
          }}
          className="flex items-center gap-2"
        >
          <Input type="number" min="0" value={min} onChange={(event) => setMin(event.target.value)} placeholder="Min" aria-label="Minimum price" className="h-8" />
          <span>–</span>
          <Input type="number" min="0" value={max} onChange={(event) => setMax(event.target.value)} placeholder="Max" aria-label="Maximum price" className="h-8" />
          <Button size="sm">Go</Button>
        </form>
      </div>

      <div>
        <h3 className="mb-2 font-semibold">Minimum rating</h3>
        <div className="flex flex-wrap gap-2">
          {[4, 3, 2].map((rating) => (
            <Button
              key={rating}
              size="xs"
              variant={get("rating") === String(rating) ? "default" : "outline"}
              onClick={() => update({ rating: get("rating") === String(rating) ? "" : rating })}
            >
              {rating}★ & up
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-2 text-sm">
        <label className="flex cursor-pointer items-center gap-2">
          <Checkbox checked={!!get("free")} onChange={(event) => update({ free: event.target.checked ? "true" : "", minPrice: "", maxPrice: "" })} />
          Free books only
        </label>
        <label className="flex cursor-pointer items-center gap-2">
          <Checkbox checked={!!get("inStock")} onChange={(event) => update({ inStock: event.target.checked ? "true" : "" })} />
          In stock only
        </label>
        <label className="flex cursor-pointer items-center gap-2">
          <Checkbox checked={!!get("featured")} onChange={(event) => update({ featured: event.target.checked ? "true" : "" })} />
          Featured
        </label>
      </div>

      {hasFilters && (
        <Button variant="destructive" size="sm" onClick={clearAll}>
          Clear all filters
        </Button>
      )}
    </aside>
  );
};

export default BookFilters;
