import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
dotenv.config({ path: "./config/config.env", quiet: true });

import { configureCloudinary } from "./config/config.Cloudinary.js";
configureCloudinary();

import connectDb from "./database/connect.Db.js";
import { errorMiddleware } from "./middlewares/error.js";
import fileUpload from "express-fileupload";
import cookieParser from "cookie-parser";
import userRoutes from "./routes/userRoutes.js";
import bookRoutes from "./routes/bookRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import couponRoutes from "./routes/couponRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import subscriberRoutes from "./routes/subscriberRoutes.js";
import statsRoutes from "./routes/statsRoutes.js";
import { seedIfEmpty } from "./seed/seed.js";

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
  console.log("JWT_SECRET is missing or too short, check config/config.env");
  process.exit(1);
}

const app = express();

app.set("trust proxy", 1);
app.use(helmet());

app.use(
  cors({
    origin: (process.env.FRONT_END_URL || "http://localhost:5173").split(","),
    credentials: true,
  }),
);

app.use(express.json({ limit: "1mb" }));
app.use(
  fileUpload({
    useTempFiles: true,
    tempFileDir: "./tmp/",
    limits: { fileSize: 3 * 1024 * 1024 }, // 3 MB
    abortOnLimit: true,
    responseOnLimit: JSON.stringify({ success: false, message: "image must be under 3 MB" }),
  }),
);
app.use(cookieParser());

app.get("/", (req, res) => res.send("BookStore server is running"));

app.use("/api/bookstore/user", userRoutes);
app.use("/api/bookstore/book", bookRoutes);
app.use("/api/bookstore/review", reviewRoutes);
app.use("/api/bookstore/order", orderRoutes);
app.use("/api/bookstore/coupon", couponRoutes);
app.use("/api/bookstore/message", messageRoutes);
app.use("/api/bookstore/subscriber", subscriberRoutes);
app.use("/api/bookstore/stats", statsRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `route not found: ${req.method} ${req.originalUrl}`,
  });
});

app.use(errorMiddleware);

const port = process.env.PORT || 5000;

const startServer = async () => {
  await connectDb();

  if (process.env.AUTO_SEED === "true") {
    await seedIfEmpty();
  }

  app.listen(port, () => {
    console.log(`port is listening at ${port}`);
  });
};

startServer();
