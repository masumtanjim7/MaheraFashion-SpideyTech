import { Product, Category, Order, User } from "../models/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// GET /api/v1/admin/stats?days=7|30
export const getDashboardStats = asyncHandler(async (req, res) => {
  const days = Number(req.query.days) === 30 ? 30 : 7;
  const startDate = new Date();
  startDate.setHours(0, 0, 0, 0);
  startDate.setDate(startDate.getDate() - (days - 1));

  const [
    totalProducts,
    activeProducts,
    lowStockCount,
    totalCategories,
    totalUsers,
    totalOrders,
    pendingOrders,
    revenueAgg,
    dailyAgg,
    recentOrders,
    lowStockProducts,
    topSellingProducts,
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
    Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          orderStatus: { $ne: "cancelled" },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenue: { $sum: "$total" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.find().populate("user", "name email").sort({ createdAt: -1 }).limit(6).lean(),
    Product.find({ stock: { $lte: 10 } })
      .populate("category", "name")
      .sort({ stock: 1 })
      .limit(6)
      .lean(),
    Product.find({ isActive: true })
      .populate("category", "name")
      .sort({ sold: -1 })
      .limit(5)
      .lean(),
  ]);

  // Build continuous daily series for the chart
  const dailyMap = Object.fromEntries(dailyAgg.map((d) => [d._id, { revenue: d.revenue, orders: d.orders }]));
  const salesChart = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    const iso = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const entry = dailyMap[iso] || { revenue: 0, orders: 0 };
    salesChart.push({ date: iso, label, revenue: entry.revenue, orders: entry.orders });
  }

  const periodRevenue = salesChart.reduce((sum, x) => sum + x.revenue, 0);
  const periodOrders = salesChart.reduce((sum, x) => sum + x.orders, 0);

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
      analytics: {
        days,
        periodRevenue,
        periodOrders,
        avgOrderValue: periodOrders > 0 ? Math.round(periodRevenue / periodOrders) : 0,
        salesChart,
      },
      recentOrders,
      lowStockProducts,
      topSellingProducts,
    },
  });
});
