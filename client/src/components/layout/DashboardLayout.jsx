import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { BookOpen, LayoutDashboard, LogOut, Mail, Menu, Moon, Package, Sun, Tag, Users } from "lucide-react";
import SideBar from "@/components/layout/SideBar";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { TopLoader } from "@/components/ui/loaders";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/hooks/useAuth";
import { useLogOutMutation } from "@/features/api/userApi";
import { notify } from "@/lib/notify";

// the menu of each role
const adminLinks = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/books", label: "Books", icon: BookOpen },
  { to: "/admin/orders", label: "Orders", icon: Package },
  { to: "/admin/coupons", label: "Coupons", icon: Tag },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/messages", label: "Messages", icon: Mail },
];

const sellerLinks = [
  { to: "/seller", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/seller/books", label: "My books", icon: BookOpen },
  { to: "/seller/orders", label: "Orders", icon: Package },
];

// one layout for the admin panel and the seller panel
const DashboardLayout = () => {
  const { user, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [logOut] = useLogOutMutation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = isAdmin ? adminLinks : sellerLinks;
  const title = isAdmin ? "admin" : "seller";

  const handleLogOut = async () => {
    try {
      await logOut().unwrap();
      notify.success("logged out");
    } catch (error) {
      notify.error(error);
    }
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-muted">
      <TopLoader />

      <div className="mx-auto flex max-w-[1500px]">
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-r border-border bg-background lg:block">
          <SideBar title={title} links={links} />
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-background/90 px-4 py-3 backdrop-blur md:px-8">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon-sm" className="lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Menu">
                <Menu />
              </Button>
              <p className="text-sm text-muted-foreground">
                Signed in as <b className="text-foreground">{user.fullName}</b> <span className="capitalize">({title})</span>
              </p>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon-sm" onClick={toggleTheme} aria-label="Toggle dark mode">
                {theme === "dark" ? <Sun /> : <Moon />}
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogOut}>
                <LogOut /> <span className="hidden sm:inline">Log out</span>
              </Button>
            </div>
          </header>

          <main className="p-4 md:p-8">
            <Outlet />
          </main>
        </div>
      </div>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        {({ close }) => (
          <SheetContent side="left" close={close} className="max-w-64">
            <SideBar title={title} links={links} onNavigate={close} />
          </SheetContent>
        )}
      </Sheet>
    </div>
  );
};

export default DashboardLayout;
