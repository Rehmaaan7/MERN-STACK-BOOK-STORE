import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";
import BookCard from "@/components/public/BookCard";
import BookFilters from "@/components/public/BookFilters";
import PageTitle from "@/components/public/PageTitle";
import Pagination from "@/components/public/Pagination";
import BookGridSkeleton from "@/components/skeletons/BookGridSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/select";
import { Sheet, SheetBody, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useGetAllBooksQuery, useGetBookMetaQuery } from "@/features/api/bookApi";

const sortOptions = [
  ["newest", "Newest first"],
  ["popular", "Most popular"],
  ["rating", "Top rated"],
  ["price_asc", "Price: low to high"],
  ["price_desc", "Price: high to low"],
  ["title", "Title A-Z"],
];

const Books = () => {
  // everything the visitor chooses lives in the url, so links can be shared
  const [params, setParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);

  const get = (key, fallback = "") => params.get(key) ?? fallback;

  const { data, isLoading, isFetching, isError, refetch } = useGetAllBooksQuery(
    `${params.toString()}${params.get("limit") ? "" : "&limit=12"}`,
  );
  const { data: meta } = useGetBookMetaQuery();

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => {
      if (value === "" || value === false || value == null) next.delete(key);
      else next.set(key, value);
    });
    if (!("page" in changes)) next.delete("page");
    setParams(next);
  };

  // the small tags above the books ("Fantasy x")
  const chips = [];
  if (get("q")) chips.push(["q", `“${get("q")}”`]);
  if (get("category")) chips.push(["category", get("category")]);
  if (get("free")) chips.push(["free", "Free books"]);
  if (get("featured")) chips.push(["featured", "Featured"]);
  if (get("inStock")) chips.push(["inStock", "In stock"]);
  if (get("rating")) chips.push(["rating", `${get("rating")}★ & up`]);
  if (get("minPrice") || get("maxPrice")) chips.push(["price", `$${get("minPrice") || 0} – $${get("maxPrice") || "∞"}`]);

  const removeChip = (key) => (key === "price" ? update({ minPrice: "", maxPrice: "" }) : update({ [key]: "" }));

  const filters = (
    <BookFilters
      key={params.toString()}
      categories={meta?.categories}
      get={get}
      update={update}
      hasFilters={chips.length > 0}
      clearAll={() => setParams({})}
    />
  );

  const books = data?.books || [];

  return (
    <>
      <PageTitle
        title={get("category") || (get("free") ? "Free books" : "All books")}
        subtitle={isLoading ? "Loading..." : `${data?.total ?? 0} ${data?.total === 1 ? "book" : "books"} found`}
      />

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[250px_1fr]">
        <div className="hidden lg:block">{filters}</div>

        <div>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setShowFilters(true)}>
              <SlidersHorizontal /> Filters
            </Button>

            <div className="flex flex-wrap gap-2">
              {chips.map(([key, label]) => (
                <button key={key} onClick={() => removeChip(key)}>
                  <Badge variant="primarySoft" className="gap-1 border-primary/40 py-1">
                    {label} <X size={12} />
                  </Badge>
                </button>
              ))}
            </div>

            <label className="ml-auto flex items-center gap-2 text-sm">
              <span className="hidden text-muted-foreground sm:inline">Sort by</span>
              <Select className="h-8 w-44" value={get("sort", "newest")} onChange={(event) => update({ sort: event.target.value })}>
                {sortOptions.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </Select>
            </label>
          </div>

          {isError ? (
            <EmptyState icon="🔌" title="Can't reach the store" text="Please check that the server is running." onRetry={refetch} />
          ) : isLoading ? (
            <BookGridSkeleton />
          ) : books.length === 0 ? (
            <EmptyState icon="🔎" title="No books match your search" text="Try different keywords or clear some filters." actionLabel="Clear filters" to="/books" />
          ) : (
            <div className={`grid grid-cols-2 gap-4 transition-opacity md:grid-cols-3 xl:grid-cols-4 ${isFetching ? "opacity-60" : ""}`}>
              {books.map((book) => (
                <BookCard key={book._id} book={book} />
              ))}
            </div>
          )}

          <Pagination
            page={data?.page || 1}
            pages={data?.pages || 1}
            onChange={(page) => {
              update({ page: page > 1 ? page : "" });
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </div>
      </div>

      <Sheet open={showFilters} onOpenChange={setShowFilters}>
        {({ close }) => (
          <SheetContent side="right" close={close} className="max-w-xs">
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
            </SheetHeader>
            <SheetBody>{filters}</SheetBody>
            <SheetFooter>
              <Button className="w-full" onClick={close}>Show {data?.total ?? 0} results</Button>
            </SheetFooter>
          </SheetContent>
        )}
      </Sheet>
    </>
  );
};

export default Books;
