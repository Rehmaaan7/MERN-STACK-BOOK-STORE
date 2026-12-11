import { Link } from "react-router-dom";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// shown when a list is empty, or when loading a list failed (pass onRetry)
export const EmptyState = ({ icon, title, text, actionLabel, to, onRetry, className }) => (
  <div className={cn("flex flex-col items-center gap-3 px-4 py-16 text-center", className)}>
    <div className="text-5xl">{icon}</div>
    <h3 className="font-heading text-xl font-semibold">{title}</h3>
    {text && <p className="max-w-md text-muted-foreground">{text}</p>}
    {actionLabel && to && (
      <Link to={to} className={cn(buttonVariants(), "mt-2")}>
        {actionLabel}
      </Link>
    )}
    {onRetry && (
      <Button variant="outline" className="mt-2" onClick={onRetry}>
        Try again
      </Button>
    )}
  </div>
);
