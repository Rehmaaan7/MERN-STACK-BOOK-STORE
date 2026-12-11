class errorHandler extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

export const errorMiddleware = (err, req, res, next) => {
  err.message = err.message || "internal server error";
  err.statusCode = err.statusCode || 500;

  if (err.code === 11000) {
    const message = `${Object.keys(err.keyValue)} already exists`;
    err = new errorHandler(message, 409);
  }
  if (err.name === "JsonWebTokenError") {
    err = new errorHandler("session is invalid, log in again", 401);
  }
  if (err.name === "TokenExpiredError") {
    err = new errorHandler("session expired, log in again", 401);
  }
  if (err.name === "CastError") {
    err = new errorHandler(`invalid ${err.path}`, 400);
  }
  if (err.name === "ValidationError") {
    err.statusCode = 400;
  }
  if (err.type === "entity.parse.failed") {
    err = new errorHandler("invalid JSON body", 400);
  }

  const errorMessage = err.errors
    ? Object.values(err.errors).map((error) => error.message).join(" ")
    : err.message;

  // do not leak internal details of unexpected errors in production
  if (err.statusCode === 500) {
    console.log(err);
  }
  const shownMessage =
    err.statusCode === 500 && process.env.NODE_ENV === "production"
      ? "internal server error"
      : errorMessage;

  return res.status(err.statusCode).json({
    success: false,
    message: shownMessage,
  });
};

export default errorHandler;
