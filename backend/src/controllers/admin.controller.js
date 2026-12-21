import { Product, Category, Order, User } from "../models/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// GET /api/v1/admin/stats
export const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalProducts,
    activeProducts,
    lowStockCount,
    totalCategories,
    totalUsers,
    totalOrders,
    pendingOrders,
    revenueAgg,
    recentOrders,
    lowStockProducts,
  ] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ isActive: true }),
    Product.countDocuments({ stock: { $lte: 10 } }),
    Category.countDocuments(),
    User.countDocuments(),
    Order.countDocuments(),
    Order.countDocuments({ orderStatus: "pending" }),
    Order.aggregate([
      { $match: { orderStatus: { $ne: "cancelled" } } },
      { $group: { _id: null, total: { $sum: "$total" } } },
    ]),
    Order.find().populate("user", "name email").sort({ createdAt: -1 }).limit(6).lean(),
    Product.find({ stock: { $lte: 10 } })
      .populate("category", "name")
      .sort({ stock: 1 })
      .limit(6)
      .lean(),
  ]);

  res.json({
    success: true,
    data: {
      counts: {
        totalProducts,
        activeProducts,
        lowStockCount,
        totalCategories,
        totalUsers,
        totalOrders,
        pendingOrders,
        totalRevenue: revenueAgg[0]?.total || 0,
      },
      recentOrders,
      lowStockProducts,
    },
  });
});
