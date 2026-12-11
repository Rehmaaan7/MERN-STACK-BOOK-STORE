import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";

const categoryIcons = {
  Classics: "🏛️", Fiction: "📖", "Science Fiction": "🚀", Fantasy: "🐉", "Mystery & Thriller": "🔍",
  Romance: "💞", History: "🏺", Science: "🔬", "Self-Help": "🌱", Biography: "🧑‍🏫",
  Technology: "💻", Philosophy: "🧠", Children: "🧸",
};

const CategoryGrid = ({ categories = [], loading }) => (
  <section className="mx-auto max-w-7xl px-4 py-10">
    <h2 className="mb-5 text-2xl font-bold md:text-3xl">Shop by category</h2>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {loading
        ? Array.from({ length: 12 }).map((_, index) => <Skeleton key={index} className="h-28 rounded-xl" />)
        : categories.map((category) => (
            <Link
              key={category.name}
              to={`/books?category=${encodeURIComponent(category.name)}`}
              className="group flex flex-col items-center gap-1 rounded-xl border border-border bg-background p-4 text-center transition hover:border-primary hover:shadow-lg"
            >
              <span className="text-3xl transition group-hover:scale-110">{categoryIcons[category.name] || "📚"}</span>
              <span className="text-sm font-semibold">{category.name}</span>
              <span className="text-xs text-muted-foreground">
                {category.count} {category.count === 1 ? "book" : "books"}
              </span>
            </Link>
          ))}
    </div>
  </section>
);

export default CategoryGrid;
