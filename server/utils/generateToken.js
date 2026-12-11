export const generateJsonWebToken = async (user, message, statusCode, res) => {
  const token = user.generateJsonWebToken();

  const isProduction = process.env.NODE_ENV === "production";

  return res
    .status(statusCode)
    .cookie("token", token, {
      expires: new Date(
        Date.now() + process.env.COOKIE_EXPIRES_IN * 24 * 60 * 60 * 1000,
      ),
      httpOnly: true,
      // frontend and backend are on different sites when deployed
      sameSite: isProduction ? "none" : "lax",
      secure: isProduction,
    })
    .json({
      success: true,
      message,
      user,
    });
};
