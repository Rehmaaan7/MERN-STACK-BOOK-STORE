import { createBrowserRouter, Outlet } from "react-router-dom";
import PublicLayout from "@/components/layout/PublicLayout";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { PageLoader } from "@/components/ui/loaders";
import { AuthenticatedUser, ProtectedRoute } from "@/routes/protectedRoutes";

import Home from "@/pages/public/Home";
import Books from "@/pages/public/Books";
import BookDetail from "@/pages/public/BookDetail";
import Cart from "@/pages/public/Cart";
import About from "@/pages/public/About";
import Contact from "@/pages/public/Contact";
import NotFound from "@/pages/public/NotFound";
import LogIn from "@/pages/auth/LogIn";
import SignUp from "@/pages/auth/SignUp";
import ForgotPassword from "@/pages/auth/ForgotPassword";
import ResetPassword from "@/pages/auth/ResetPassword";

// these pages are loaded only when they are opened, so the website starts faster
const lazyPage = (importPage) => () =>
  importPage().then((module) => ({ Component: module.default }));

export const appRouter = createBrowserRouter([
  // ---------------------------------------------------------------- public + customer
  {
    path: "/",
    element: <PublicLayout />,
    hydrateFallbackElement: <PageLoader />,
    children: [
      // public: everyone
      { index: true, element: <Home /> },
      { path: "books", element: <Books /> },
      { path: "books/:slug", element: <BookDetail /> },
      { path: "cart", element: <Cart /> },
      { path: "about", element: <About /> },
      { path: "contact", element: <Contact /> },

      // auth pages: a logged in user is sent to his own page
      { path: "login", element: <AuthenticatedUser><LogIn /></AuthenticatedUser> },
      { path: "register", element: <AuthenticatedUser><SignUp /></AuthenticatedUser> },
      { path: "password/forgot", element: <AuthenticatedUser><ForgotPassword /></AuthenticatedUser> },
      { path: "password/reset/:token", element: <ResetPassword /> },

      // customer pages: any logged in user (customer, seller or admin)
      {
        element: <ProtectedRoute><Outlet /></ProtectedRoute>,
        children: [
          { path: "checkout", lazy: lazyPage(() => import("@/pages/customer/Checkout")) },
          { path: "orders", lazy: lazyPage(() => import("@/pages/customer/Orders")) },
          { path: "orders/:id", lazy: lazyPage(() => import("@/pages/customer/OrderDetail")) },
          { path: "wishlist", lazy: lazyPage(() => import("@/pages/customer/Wishlist")) },
          { path: "profile", lazy: lazyPage(() => import("@/pages/customer/Profile")) },
        ],
      },

      { path: "*", element: <NotFound /> },
    ],
  },

  // ---------------------------------------------------------------- seller panel
  {
    path: "/seller",
    element: <ProtectedRoute allowedRoles={["seller"]}><DashboardLayout /></ProtectedRoute>,
    hydrateFallbackElement: <PageLoader />,
    children: [
      { index: true, lazy: lazyPage(() => import("@/pages/seller/Dashboard")) },
      { path: "books", lazy: lazyPage(() => import("@/pages/seller/Books")) },
      { path: "orders", lazy: lazyPage(() => import("@/pages/seller/Orders")) },
    ],
  },

  // ---------------------------------------------------------------- admin panel
  {
    path: "/admin",
    element: <ProtectedRoute allowedRoles={["admin"]}><DashboardLayout /></ProtectedRoute>,
    hydrateFallbackElement: <PageLoader />,
    children: [
      { index: true, lazy: lazyPage(() => import("@/pages/admin/Dashboard")) },
      { path: "books", lazy: lazyPage(() => import("@/pages/admin/Books")) },
      { path: "orders", lazy: lazyPage(() => import("@/pages/admin/Orders")) },
      { path: "coupons", lazy: lazyPage(() => import("@/pages/admin/Coupons")) },
      { path: "users", lazy: lazyPage(() => import("@/pages/admin/Users")) },
      { path: "messages", lazy: lazyPage(() => import("@/pages/admin/Messages")) },
    ],
  },
]);
