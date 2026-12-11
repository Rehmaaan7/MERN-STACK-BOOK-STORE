import { useSelector } from "react-redux";

// the logged in user and his role, from anywhere in the app
export const useAuth = () => {
  const { user, isAuthenticated, isLoading } = useSelector((state) => state.auth);

  return {
    user,
    isAuthenticated,
    isLoading,
    isAdmin: user?.role === "admin",
    isSeller: user?.role === "seller",
    isCustomer: user?.role === "customer",
    wishlistIds: new Set((user?.wishlist || []).map(String)),
  };
};
