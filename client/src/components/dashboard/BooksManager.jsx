import { useEffect, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import BookForm from "@/components/dashboard/BookForm";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import BookCover from "@/components/public/BookCover";
import Pagination from "@/components/public/Pagination";
import TableSkeleton from "@/components/skeletons/TableSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/hooks/useAuth";
import { useDeleteBookMutation, useGetBookMetaQuery, useGetMyBooksQuery } from "@/features/api/bookApi";
import { notify } from "@/lib/notify";
import { money } from "@/lib/utils";

// the books table. A seller sees only his own books, the admin sees every book.
const BooksManager = () => {
  const { isAdmin } = useAuth();
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(undefined); // undefined = closed, {} = new book, book = edit

  // wait until the user stops typing before asking the server
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, isLoading, isFetching, isError, refetch } = useGetMyBooksQuery({ q: query, page });
  const { data: meta } = useGetBookMetaQuery();
  const [deleteBook] = useDeleteBookMutation();
  const books = data?.books || [];

  const handleDelete = (book) =>
    notify.confirm({
      title: `Delete “${book.title}”?`,
      description: "its reviews are deleted too",
      onConfirm: async () => {
        const result = await deleteBook(book._id).unwrap();
        notify.success(result.message);
      },
    });

  return (
    <>
      <DashboardHeader title={isAdmin ? "Books" : "My books"} subtitle={`${data?.total ?? 0} books`}>
        <div className="relative">
          <Search size={14} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search books..." className="h-8 w-52 pl-8" />
        </div>
        <Button size="sm" onClick={() => setEditing({})}>
          <Plus /> Add book
        </Button>
      </DashboardHeader>

      {isLoading ? (
        <TableSkeleton rows={6} columns={5} />
      ) : isError ? (
        <EmptyState icon="🔌" title="Can't load books" onRetry={refetch} />
      ) : (
        <div className={`rounded-xl border border-border bg-background transition-opacity ${isFetching ? "opacity-60" : ""}`}>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Book</TableHead>
                <TableHead>Category</TableHead>
                {isAdmin && <TableHead>Seller</TableHead>}
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Sold</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {books.map((book) => (
                <TableRow key={book._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-9 shrink-0"><BookCover book={book} /></div>
                      <div>
                        <p className="font-semibold">
                          {book.title} {book.featured && <Badge variant="warning">★</Badge>}
                        </p>
                        <p className="text-xs text-muted-foreground">{book.author}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{book.category}</TableCell>
                  {isAdmin && <TableCell>{book.seller?.fullName || "Store"}</TableCell>}
                  <TableCell>
                    {book.price === 0 ? <Badge variant="success">Free</Badge> : (
                      <>
                        {money(book.finalPrice)}
                        {book.discountPercent > 0 && <Badge className="ml-1">-{book.discountPercent}%</Badge>}
                      </>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className={book.stock === 0 ? "font-bold text-destructive" : book.stock <= 5 ? "font-bold text-warning" : ""}>{book.stock}</span>
                  </TableCell>
                  <TableCell>{book.soldCount}</TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    <Button variant="ghost" size="icon-xs" onClick={() => setEditing(book)} aria-label="Edit"><Pencil /></Button>
                    <Button variant="destructive" size="icon-xs" className="ml-1" onClick={() => handleDelete(book)} aria-label="Delete"><Trash2 /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {books.length === 0 && (
            <p className="py-10 text-center text-muted-foreground">
              {isAdmin || query ? "No books found" : "You have not added any books yet. Click “Add book” to start selling."}
            </p>
          )}
        </div>
      )}

      <Pagination page={data?.page || 1} pages={data?.pages || 1} onChange={setPage} />

      <Sheet open={editing !== undefined} onOpenChange={(open) => !open && setEditing(undefined)}>
        {({ close }) => (
          <SheetContent close={close} className="max-w-xl">
            <BookForm book={editing} categories={meta?.categories} isAdmin={isAdmin} close={close} />
          </SheetContent>
        )}
      </Sheet>
    </>
  );
};

export default BooksManager;
