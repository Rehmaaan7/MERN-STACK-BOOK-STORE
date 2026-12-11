import { asyncHandler } from "../middlewares/catchAsyncErrors.js";
import { User } from "../models/userSchema.js";
import { Book } from "../models/bookSchema.js";
import { Order } from "../models/orderSchema.js";
import { Message } from "../models/messageSchema.js";
import { Subscriber } from "../models/subscriberSchema.js";

// numbers for the admin dashboard
export const getAdminStats = asyncHandler(async (req, res, next) => {
  const since = new Date(Date.now() - 13 * 864e5);
  since.setHours(0, 0, 0, 0);
  const notCancelled = { status: { $ne: "cancelled" } };

  const [users, books, orders, revenueResult, byStatus, daily, topBooks, lowStock, recentOrders, unreadMessages, subscribers] =
    await Promise.all([
      User.countDocuments(),
      Book.countDocuments(),
      Order.countDocuments(),
      Order.aggregate([
        { $match: notCancelled },
        { $group: { _id: null, revenue: { $sum: "$total" } } },
      ]),
      Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Order.aggregate([
        { $match: { ...notCancelled, createdAt: { $gte: since } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            revenue: { $sum: "$total" },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Book.find({ soldCount: { $gt: 0 } }).sort({ soldCount: -1 }).limit(5).select("title author soldCount"),
      Book.find({ stock: { $lte: 5 } }).sort({ stock: 1 }).limit(8).select("title stock"),
      Order.find().sort({ createdAt: -1 }).limit(6).populate("user", "fullName"),
      Message.countDocuments({ read: false }),
      Subscriber.countDocuments(),
    ]);

  // days without orders show as 0 so the chart has no gaps
  const dayMap = Object.fromEntries(daily.map((day) => [day._id, day]));
  const series = [];
  for (let i = 13; i >= 0; i--) {
    const date = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10);
    series.push({
      date,
      revenue: dayMap[date]?.revenue || 0,
      orders: dayMap[date]?.orders || 0,
    });
  }

  return res.status(200).json({
    success: true,
    totals: {
      users,
      books,
      orders,
      revenue: revenueResult[0]?.revenue || 0,
      unreadMessages,
      subscribers,
    },
    byStatus: Object.fromEntries(byStatus.map((item) => [item._id, item.count])),
    series,
    topBooks,
    lowStock,
    recentOrders,
  });
});

// numbers for the seller dashboard
export const getSellerStats = asyncHandler(async (req, res, next) => {
  const sellerId = req.user._id;

  const [books, earned, orderCount] = await Promise.all([
    Book.find({ seller: sellerId }).select("title stock soldCount"),
    // add up price x qty of MY items in orders that were not cancelled
    Order.aggregate([
      { $match: { status: { $ne: "cancelled" }, "items.seller": sellerId } },
      { $unwind: "$items" },
      { $match: { "items.seller": sellerId } },
      {
        $group: {
          _id: null,
          revenue: { $sum: { $multiply: ["$items.price", "$items.qty"] } },
          units: { $sum: "$items.qty" },
        },
      },
    ]),
    Order.countDocuments({ "items.seller": sellerId }),
  ]);

  return res.status(200).json({
    success: true,
    totals: {
      books: books.length,
      orders: orderCount,
      unitsSold: earned[0]?.units || 0,
      revenue: earned[0]?.revenue || 0,
    },
    topBooks: [...books].sort((a, b) => b.soldCount - a.soldCount).slice(0, 5),
    lowStock: books.filter((book) => book.stock <= 5).sort((a, b) => a.stock - b.stock),
  });
});
