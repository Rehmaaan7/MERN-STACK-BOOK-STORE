import { Toaster as Sonner } from "sonner";
import { CircleAlert, CircleCheck, Info, Loader2, TriangleAlert, X } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

// the notification (toast) container, themed like the rest of the website
// the look of the toasts is in index.css (search for "sonner")
const Toaster = (props) => {
  const { theme } = useTheme();

  return (
    <Sonner
      theme={theme}
      position="top-center"
      closeButton
      visibleToasts={3}
      gap={10}
      icons={{
        success: <CircleCheck className="size-5 text-success" />,
        error: <CircleAlert className="size-5 text-destructive" />,
        warning: <TriangleAlert className="size-5 text-warning" />,
        info: <Info className="size-5 text-info" />,
        loading: <Loader2 className="size-5 animate-spin text-primary" />,
        close: <X className="size-3" />,
      }}
      style={{
        "--normal-bg": "var(--popover)",
        "--normal-text": "var(--popover-foreground)",
        "--normal-border": "var(--border)",
      }}
      {...props}
    />
  );
};

export { Toaster };
