import errorHandler from "./error.js";

// allow only the given roles, example: allowRoles("admin", "seller")
const allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new errorHandler("user is not authenticated", 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new errorHandler("you are not authorized to access this resource", 403)
      );
    }

    next();
  };
};

export const isAdmin = allowRoles("admin");
export const isSeller = allowRoles("seller");
export const isSellerOrAdmin = allowRoles("seller", "admin");
export const isOwner = allowRoles("owner")
