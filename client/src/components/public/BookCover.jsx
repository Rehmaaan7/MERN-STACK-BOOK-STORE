import { useState } from "react";
import { cn, hashText } from "@/lib/utils";

const palettes = [
  ["#be123c", "#4c0519"], ["#1d4ed8", "#172554"], ["#047857", "#022c22"], ["#b45309", "#451a03"],
  ["#6d28d9", "#2e1065"], ["#0e7490", "#083344"], ["#a21caf", "#4a044e"], ["#334155", "#0f172a"],
];

// shows the cover image, or draws a cover (colour from the title) when there is no image
const BookCover = ({ book, className }) => {
  const [failed, setFailed] = useState(false);

  // a book from the server has { secure_url }, an order item has a plain url text
  const cover = book.coverImage;
  const src = typeof cover === "string" ? cover : cover?.secure_url;

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={`Cover of ${book.title}`}
        loading="lazy"
        onError={() => setFailed(true)}
        className={cn("aspect-[2/3] w-full rounded-md object-cover shadow-md", className)}
      />
    );
  }

  const [from, to] = palettes[hashText(book.title) % palettes.length];

  return (
    <div
      role="img"
      aria-label={`Cover of ${book.title}`}
      className={cn("relative aspect-[2/3] w-full overflow-hidden rounded-md p-4 text-white shadow-md", className)}
      style={{ background: `linear-gradient(145deg, ${from}, ${to})` }}
    >
      <div className="absolute inset-y-0 left-0 w-2 bg-black/25" />
      <div className="absolute inset-3 rounded-sm border border-white/25" />
      <div className="relative flex h-full flex-col items-center justify-between px-2 py-3 text-center">
        <div className="h-px w-8 bg-white/50" />
        <p className="font-heading line-clamp-4 text-[clamp(0.8rem,2.4vw,1.15rem)] leading-tight font-bold">
          {book.title}
        </p>
        <p className="line-clamp-2 text-[0.65rem] tracking-widest uppercase opacity-80">{book.author}</p>
      </div>
    </div>
  );
};

export default BookCover;
