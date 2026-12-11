import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// Usage:
// <DropdownMenu trigger={<button>Open</button>}>{({ close }) => <DropdownItem onClick={close}>One</DropdownItem>}</DropdownMenu>
function DropdownMenu({ trigger, children, align = "right", className }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event) => event.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <div onClick={() => setOpen((previous) => !previous)}>{trigger}</div>
      {open && (
        <div
          className={cn(
            "animate-pop-in absolute z-50 mt-2 max-h-96 w-60 overflow-y-auto rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-xl",
            align === "right" ? "right-0" : "left-0",
            className,
          )}
        >
          {children({ close: () => setOpen(false) })}
        </div>
      )}
    </div>
  );
}

function DropdownLabel({ className, ...props }) {
  return <p className={cn("truncate px-3 py-2 text-xs font-semibold text-muted-foreground", className)} {...props} />;
}

function DropdownItem({ className, destructive, ...props }) {
  return (
    <button
      type="button"
      className={cn(
        "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-muted",
        destructive && "text-destructive hover:bg-destructive/10",
        className,
      )}
      {...props}
    />
  );
}

export { DropdownMenu, DropdownLabel, DropdownItem };
