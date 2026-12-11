import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

function FieldGroup({ className, ...props }) {
  return <div data-slot="field-group" className={cn("flex w-full flex-col gap-4", className)} {...props} />;
}

function Field({ className, ...props }) {
  return <div data-slot="field" className={cn("flex w-full flex-col gap-1.5", className)} {...props} />;
}

function FieldLabel({ className, ...props }) {
  return <Label className={cn(className)} {...props} />;
}

function FieldDescription({ className, ...props }) {
  return <p data-slot="field-description" className={cn("text-xs text-muted-foreground", className)} {...props} />;
}

function FieldError({ className, children, ...props }) {
  if (!children) return null;
  return (
    <p data-slot="field-error" className={cn("text-xs text-destructive", className)} {...props}>
      {children}
    </p>
  );
}

export { FieldGroup, Field, FieldLabel, FieldDescription, FieldError };
