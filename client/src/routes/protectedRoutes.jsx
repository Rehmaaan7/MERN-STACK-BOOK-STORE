import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { PageLoader } from "@/components/ui/loaders";

// each role has its own home page
const homeOfRole = { admin: "/admin", seller: "/seller", customer: "/" };

// <ProtectedRoute allowedRoles={["admin"]}>...</ProtectedRoute>
// no allowedRoles = any logged in user
export const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <PageLoader text="Checking your account..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={homeOfRole[user.role] || "/"} replace />;
  }

  return children;
};

// login / sign up pages: a logged in user goes to his own home page
export const AuthenticatedUser = ({ children }) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <PageLoader />;
  }

  if (isAuthenticated) {
    const from = location.state?.from;
    return <Navigate to={from || homeOfRole[user.role] || "/"} replace />;
  }

  return children;
};
