import { NavLink, Link } from "react-router-dom";
import { Home } from "lucide-react";
import { cn } from "@/lib/utils";

// links = [{ to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true }]
const SideBar = ({ title, links, onNavigate }) => (
  <div className="flex h-full flex-col">
    <div className="border-b border-border p-5">
      <Link to="/" className="font-heading text-xl font-bold">
        Book<span className="text-primary">Store</span>{" "}
        <span className="font-sans text-xs font-normal text-muted-foreground">{title}</span>
      </Link>
    </div>

    <nav className="flex-1 space-y-1 p-3">
      {links.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition hover:bg-muted",
              isActive && "bg-primary text-primary-foreground hover:bg-primary",
            )
          }
        >
          <Icon size={18} /> {label}
        </NavLink>
      ))}

      <Link
        to="/"
        onClick={onNavigate}
        className="mt-4 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted"
      >
        <Home size={18} /> Back to store
      </Link>
    </nav>
  </div>
);

export default SideBar;
