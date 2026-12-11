import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

// shows stars: <Rating value={4.2} count={10} />
export const Rating = ({ value = 0, count, size = 14, showCount = true }) => (
  <div className="flex items-center gap-1" aria-label={`Rated ${value} out of 5`}>
    <div className="flex">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={star <= Math.round(value) ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}
        />
      ))}
    </div>
    {showCount && (
      <span className="text-xs text-muted-foreground">
        {count > 0 ? `${value.toFixed(1)} (${count})` : "No ratings"}
      </span>
    )}
  </div>
);

// stars to click: <RatingInput value={rating} onChange={setRating} />
export const RatingInput = ({ value, onChange }) => (
  <div className="flex gap-1">
    {[1, 2, 3, 4, 5].map((star) => (
      <button
        type="button"
        key={star}
        onClick={() => onChange(star)}
        aria-label={`${star} star${star > 1 ? "s" : ""}`}
      >
        <Star
          size={26}
          className={cn(
            star <= value ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40 hover:text-amber-300",
          )}
        />
      </button>
    ))}
  </div>
);
