import { useState } from "react";
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  BookOpen, ChevronDown, Heart, LayoutDashboard, LogOut, Menu, Moon, Package,
  Search, ShoppingCart, Sun, User, X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DropdownItem, DropdownLabel, DropdownMenu } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { useGetBookMetaQuery } from "@/features/api/bookApi";
import { useLogOutMutation } from "@/features/api/userApi";
import { notify } from "@/lib/notify";
import { cn } from "@/lib/utils";

// the search box (own component, it starts empty again when the page changes)
const NavSearch = ({ initial, className, onSearch }) => {
  const navigate = useNavigate();
  const [search, setSearch] = useState(initial);

  const handleSearch = (event) => {
    event.preventDefault();
    navigate(search.trim() ? `/books?q=${encodeURIComponent(search.trim())}` : "/books");
    onSearch?.();
  };

  return (
    <form onSubmit={handleSearch} className={cn("relative", className)} role="search">
      <Search size={16} className="pointer-events-none absolute top-1/2 left-3 z-10 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        type="search"
        placeholder="Search title, author, ISBN..."
        className="h-8 pl-9"
        aria-label="Search books"
      />
    </form>
  );
};

const navLinkClass = ({ isActive }) =>
  cn(
    "rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-muted",
    isActive && "text-primary",
  );

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, isSeller, wishlistIds } = useAuth();
  const { count } = useCart();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const [logOut] = useLogOutMutation();
  const { data: meta } = useGetBookMetaQuery();
  const [menuOpen, setMenuOpen] = useState(false);

  const categories = meta?.categories || [];
  const searchKey = location.pathname + (params.get("q") || "");

  const handleLogOut = async () => {
    try {
      await logOut().unwrap();
      notify.success("logged out", "see you soon");
    } catch (error) {
      notify.error(error);
    }
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold">
          <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
            <BookOpen size={20} />
          </span>
          <span className="font-heading hidden sm:inline">
            Book<span className="text-primary">Store</span>
          </span>
        </Link>

        <nav className="ml-4 hidden items-center lg:flex">
          <NavLink to="/" end className={navLinkClass}>Home</NavLink>
          <NavLink to="/books" end className={navLinkClass}>Books</NavLink>

          <DropdownMenu
            align="left"
            trigger={
              <button type="button" className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted">
                Categories <ChevronDown size={14} />
              </button>
            }
          >
            {({ close }) =>
              categories.map((category) => (
                <Link
                  key={category.name}
                  to={`/books?category=${encodeURIComponent(category.name)}`}
                  onClick={close}
                  className="flex items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-muted"
                >
                  {category.name}
                  <Badge variant="muted">{category.count}</Badge>
                </Link>
              ))
            }
          </DropdownMenu>

          <Link to="/books?free=true" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted">Free</Link>
          <NavLink to="/about" className={navLinkClass}>About</NavLink>
          <NavLink to="/contact" className={navLinkClass}>Contact</NavLink>
        </nav>

        <NavSearch key={searchKey} initial={params.get("q") || ""} className="ml-auto hidden w-full max-w-xs md:block" />

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Button variant="ghost" size="icon-sm" className="rounded-full" onClick={toggleTheme} aria-label="Toggle dark mode">
            {theme === "dark" ? <Sun /> : <Moon />}
          </Button>

          <Link to="/wishlist" className="relative grid size-8 place-items-center rounded-full hover:bg-muted" aria-label="Wishlist">
            {isAuthenticated && wishlistIds.size > 0 && (
              <span className="absolute -top-0.5 -right-0.5 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[0.65rem] font-bold text-primary-foreground">
                {wishlistIds.size}
              </span>
            )}
            <Heart size={18} />
          </Link>

          <Link to="/cart" className="relative grid size-8 place-items-center rounded-full hover:bg-muted" aria-label="Cart">
            {count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[0.65rem] font-bold text-primary-foreground">
                {count}
              </span>
            )}
            <ShoppingCart size={18} />
          </Link>

          {isAuthenticated ? (
            <DropdownMenu
              trigger={
                <Button variant="ghost" size="sm" className="gap-2">
                  <span className="grid size-7 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {user.fullName[0]?.toUpperCase()}
                  </span>
                  <span className="hidden max-w-24 truncate md:inline">{user.fullName.split(" ")[0]}</span>
                </Button>
              }
            >
              {({ close }) => (
                <>
                  <DropdownLabel>{user.email}</DropdownLabel>
                  <Link to="/profile" onClick={close} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted"><User size={16} /> My profile</Link>
                  <Link to="/orders" onClick={close} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted"><Package size={16} /> My orders</Link>
                  <Link to="/wishlist" onClick={close} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted"><Heart size={16} /> Wishlist</Link>
                  {isSeller && (
                    <Link to="/seller" onClick={close} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted"><LayoutDashboard size={16} /> Seller panel</Link>
                  )}
                  {isAdmin && (
                    <Link to="/admin" onClick={close} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted"><LayoutDashboard size={16} /> Admin panel</Link>
                  )}
                  <DropdownItem destructive onClick={() => { close(); handleLogOut(); }}>
                    <LogOut size={16} /> Log out
                  </DropdownItem>
                </>
              )}
            </DropdownMenu>
          ) : (
            <div className="hidden items-center gap-1 sm:flex">
              <Link to="/login" className="rounded-lg px-3 py-1.5 text-sm font-medium hover:bg-muted">Log in</Link>
              <Link to="/register" className="rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">Sign up</Link>
            </div>
          )}

          <Button variant="ghost" size="icon-sm" className="lg:hidden" onClick={() => setMenuOpen((open) => !open)} aria-label="Menu">
            {menuOpen ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      {menuOpen && (
        <div onClick={(event) => event.target.closest("a") && setMenuOpen(false)} className="animate-fade-in border-t border-border bg-background px-4 pt-3 pb-4 lg:hidden">
          <NavSearch key={searchKey} initial={params.get("q") || ""} className="mb-3 md:hidden" onSearch={() => setMenuOpen(false)} />
          <div className="grid grid-cols-2 gap-1">
            {[["/", "Home"], ["/books", "All books"], ["/books?free=true", "Free books"], ["/about", "About"], ["/contact", "Contact"]].map(([to, label]) => (
              <Link key={to} to={to} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted">{label}</Link>
            ))}
            {!isAuthenticated && (
              <>
                <Link to="/login" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted">Log in</Link>
                <Link to="/register" className="rounded-lg px-3 py-2 text-sm font-medium text-primary hover:bg-muted">Sign up</Link>
              </>
            )}
          </div>
          <p className="mt-3 mb-1 text-xs font-semibold text-muted-foreground uppercase">Categories</p>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Link key={category.name} to={`/books?category=${encodeURIComponent(category.name)}`}>
                <Badge variant="outline">{category.name}</Badge>
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
