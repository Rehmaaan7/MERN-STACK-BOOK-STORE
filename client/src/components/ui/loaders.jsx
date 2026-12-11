import { useEffect, useState } from "react";
import { useNavigation } from "react-router-dom";
import { Loader2, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

// small spinner for buttons: <Spinner />
export const Spinner = ({ className }) => (
  <Loader2 className={cn("size-4 animate-spin", className)} />
);

// centered spinner for a part of a page
export const SectionLoader = ({ className, text }) => (
  <div className={cn("flex flex-col items-center justify-center gap-3 py-16", className)}>
    <Loader2 className="size-8 animate-spin text-primary" />
    {text && <p className="text-sm text-muted-foreground">{text}</p>}
  </div>
);

// full screen loader (first visit, checking login)
export const PageLoader = ({ text = "Loading..." }) => (
  <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background">
    <div className="relative grid size-14 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
      <BookOpen className="size-7" />
      <span className="absolute -inset-1 animate-ping rounded-2xl border-2 border-primary/40" />
    </div>
    <p className="text-sm text-muted-foreground">{text}</p>
  </div>
);

// thin bar at the top of the page while the page changes
export const TopLoader = () => {
  const navigation = useNavigation();
  const [visible, setVisible] = useState(false);
  const busy = navigation.state !== "idle";

  // show the bar only if the page takes more than a moment, hide it a little after it finished
  useEffect(() => {
    const timer = setTimeout(() => setVisible(busy), busy ? 120 : 250);
    return () => clearTimeout(timer);
  }, [busy]);

  if (!visible) return null;

  return (
    <div className="fixed top-0 right-0 left-0 z-[100] h-0.5 overflow-hidden bg-primary/20">
      <div className="animate-loading-bar h-full w-1/3 bg-primary" />
    </div>
  );
};
