import { EmptyState } from "@/components/ui/empty-state";

const NotFound = () => (
  <div className="min-h-[60vh]">
    <EmptyState icon="🧭" title="404 – Page not found" text="The page you’re looking for doesn’t exist or has moved." actionLabel="Back to home" to="/" />
  </div>
);

export default NotFound;
