import { cn } from "@/lib/utils";

function Checkbox({ className, ...props }) {
  return (
    <input
      type="checkbox"
      data-slot="checkbox"
      className={cn("size-4 cursor-pointer rounded border-input accent-primary", className)}
      {...props}
    />
  );
}

export { Checkbox };
