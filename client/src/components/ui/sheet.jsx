import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

// A side panel. Usage:
// <Sheet open={open} onOpenChange={setOpen}><SheetContent side="right">...</SheetContent></Sheet>
function Sheet({ open, onOpenChange, children }) {
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event) => event.key === "Escape" && onOpenChange(false);
    document.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = "";
    };
  }, [open, onOpenChange]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex" data-sheet>
      <div className="animate-fade-in absolute inset-0 bg-black/50" onClick={() => onOpenChange(false)} />
      {children({ close: () => onOpenChange(false) })}
    </div>,
    document.body,
  );
}

function SheetContent({ side = "right", className, close, children }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className={cn(
        "relative flex h-full w-full max-w-md flex-col overflow-hidden bg-background shadow-2xl",
        side === "right" ? "animate-slide-in-right ml-auto border-l" : "animate-slide-in-left mr-auto border-r",
        className,
      )}
    >
      <button
        type="button"
        onClick={close}
        aria-label="Close"
        className="absolute top-4 right-4 z-10 rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <X className="size-4" />
      </button>
      {children}
    </div>
  );
}

function SheetHeader({ className, ...props }) {
  return <div className={cn("flex flex-col gap-1 border-b border-border p-5 pr-12", className)} {...props} />;
}

function SheetTitle({ className, ...props }) {
  return <h2 className={cn("font-heading text-xl font-bold", className)} {...props} />;
}

function SheetDescription({ className, ...props }) {
  return <p className={cn("text-sm text-muted-foreground", className)} {...props} />;
}

function SheetBody({ className, ...props }) {
  return <div className={cn("flex-1 overflow-y-auto p-5", className)} {...props} />;
}

function SheetFooter({ className, ...props }) {
  return <div className={cn("flex gap-2 border-t border-border p-4", className)} {...props} />;
}

export { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetBody, SheetFooter };
