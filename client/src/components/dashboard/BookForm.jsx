import { useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import BookCover from "@/components/public/BookCover";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/loaders";
import { SheetBody, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useAddNewBookMutation, useUpdateBookMutation } from "@/features/api/bookApi";
import { notify } from "@/lib/notify";

const emptyBook = {
  title: "", author: "", category: "", price: "", discountPercent: 0, stock: 10, isbn: "",
  publisher: "", language: "English", pages: "", publishedYear: "", description: "", tags: "", featured: false,
};

// add or edit a book. book = the book to edit (nothing = new book). Used by sellers and admin.
const BookForm = ({ book, categories = [], isAdmin, close }) => {
  const isEditing = !!book?._id;
  const [form, setForm] = useState(
    isEditing ? { ...emptyBook, ...book, tags: (book.tags || []).join(", ") } : emptyBook,
  );
  const [coverFile, setCoverFile] = useState(null);
  const [preview, setPreview] = useState("");
  const fileRef = useRef(null);

  const [addNewBook, { isLoading: adding }] = useAddNewBookMutation();
  const [updateBook, { isLoading: updating }] = useUpdateBookMutation();
  const isLoading = adding || updating;

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handleCover = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      notify.error({ message: "please choose an image file" });
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      notify.error({ message: "image must be under 3 MB" });
      return;
    }
    setCoverFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    // the server expects form data because the cover is a file
    const data = new FormData();
    ["title", "author", "category", "price", "discountPercent", "stock", "isbn", "publisher", "language", "pages", "publishedYear", "description", "tags"].forEach((key) => {
      if (form[key] !== undefined && form[key] !== null) data.append(key, form[key]);
    });
    if (isAdmin) data.append("featured", form.featured);
    if (coverFile) data.append("coverImage", coverFile);

    try {
      const result = isEditing
        ? await updateBook({ id: book._id, inputData: data }).unwrap()
        : await addNewBook(data).unwrap();
      notify.success(result.message, form.title);
      close();
    } catch (error) {
      notify.error(error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex h-full flex-col overflow-hidden">
      <SheetHeader>
        <SheetTitle>{isEditing ? "Edit book" : "Add a new book"}</SheetTitle>
        <SheetDescription>Fields with * are required.</SheetDescription>
      </SheetHeader>

      <SheetBody className="space-y-4">
        <div className="flex items-start gap-4">
          <div className="w-24 shrink-0">
            <BookCover book={{ title: form.title || "New book", author: form.author, coverImage: preview || book?.coverImage }} />
          </div>
          <div className="space-y-2">
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleCover} />
            <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current.click()}>
              <ImagePlus /> {coverFile || book?.coverImage?.secure_url ? "Change cover" : "Upload cover"}
            </Button>
            <p className="text-xs text-muted-foreground">JPG, PNG or WEBP, up to 3 MB. Without a cover, one is drawn for you.</p>
          </div>
        </div>

        <Field>
          <FieldLabel htmlFor="title">Title *</FieldLabel>
          <Input id="title" name="title" required value={form.title} onChange={handleChange} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="author">Author *</FieldLabel>
            <Input id="author" name="author" required value={form.author} onChange={handleChange} />
          </Field>
          <Field>
            <FieldLabel htmlFor="category">Category *</FieldLabel>
            <Input id="category" name="category" required list="categories" value={form.category} onChange={handleChange} />
            <datalist id="categories">
              {categories.map((category) => <option key={category.name} value={category.name} />)}
            </datalist>
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field>
            <FieldLabel htmlFor="price">Price (USD) *</FieldLabel>
            <Input id="price" name="price" type="number" min="0" step="0.01" required value={form.price} onChange={handleChange} />
          </Field>
          <Field>
            <FieldLabel htmlFor="discountPercent">Discount %</FieldLabel>
            <Input id="discountPercent" name="discountPercent" type="number" min="0" max="90" value={form.discountPercent} onChange={handleChange} />
          </Field>
          <Field>
            <FieldLabel htmlFor="stock">Stock</FieldLabel>
            <Input id="stock" name="stock" type="number" min="0" value={form.stock} onChange={handleChange} />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field>
            <FieldLabel htmlFor="isbn">ISBN</FieldLabel>
            <Input id="isbn" name="isbn" value={form.isbn} onChange={handleChange} />
          </Field>
          <Field>
            <FieldLabel htmlFor="publisher">Publisher</FieldLabel>
            <Input id="publisher" name="publisher" value={form.publisher} onChange={handleChange} />
          </Field>
          <Field>
            <FieldLabel htmlFor="language">Language</FieldLabel>
            <Input id="language" name="language" value={form.language} onChange={handleChange} />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="pages">Pages</FieldLabel>
            <Input id="pages" name="pages" type="number" min="0" value={form.pages ?? ""} onChange={handleChange} />
          </Field>
          <Field>
            <FieldLabel htmlFor="publishedYear">Published year</FieldLabel>
            <Input id="publishedYear" name="publishedYear" type="number" value={form.publishedYear ?? ""} onChange={handleChange} />
          </Field>
        </div>
        <Field>
          <FieldLabel htmlFor="tags">Tags</FieldLabel>
          <Input id="tags" name="tags" value={form.tags} onChange={handleChange} placeholder="adventure, classic" />
          <FieldDescription>Separate tags with a comma.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="description">Description</FieldLabel>
          <Textarea id="description" name="description" rows={5} maxLength={5000} value={form.description} onChange={handleChange} />
        </Field>
        {isAdmin && (
          <label className="flex items-center gap-2 text-sm">
            <Checkbox name="featured" checked={!!form.featured} onChange={handleChange} /> Featured on the home page
          </label>
        )}
      </SheetBody>

      <SheetFooter>
        <Button type="button" variant="ghost" onClick={close}>Cancel</Button>
        <Button className="flex-1" disabled={isLoading}>
          {isLoading ? <Spinner /> : isEditing ? "Save changes" : "Add book"}
        </Button>
      </SheetFooter>
    </form>
  );
};

export default BookForm;
