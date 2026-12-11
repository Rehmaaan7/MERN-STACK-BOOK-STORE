import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

// a number with an icon (dashboards). Give "to" to make it a link.
const StatCard = ({ icon: Icon, label, value, to, color }) => {
  const content = (
    <>
      <span className={cn("grid size-12 place-items-center rounded-xl", color)}>
        <Icon size={22} />
      </span>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
    </>
  );

  const className = "flex items-center gap-4 rounded-xl border border-border bg-background p-5";

  return to ? (
    <Link to={to} className={cn(className, "transition hover:shadow-md")}>{content}</Link>
  ) : (
    <div className={className}>{content}</div>
  );
};

export default StatCard;
