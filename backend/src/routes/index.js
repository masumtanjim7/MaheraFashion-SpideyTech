import { Router } from "express";
import authRoutes from "./auth.routes.js";
import categoryRoutes from "./category.routes.js";
import productRoutes from "./product.routes.js";
import orderRoutes from "./order.routes.js";
import userRoutes from "./user.routes.js";
import settingsRoutes from "./settings.routes.js";
import uploadRoutes from "./upload.routes.js";
import adminRoutes from "./admin.routes.js";
import contactRoutes from "./contact.routes.js";

const router = Router();

router.get("/health", (req, res) => res.json({ success: true, status: "ok" }));

router.use("/auth", authRoutes);
router.use("/categories", categoryRoutes);
router.use("/products", productRoutes);
router.use("/orders", orderRoutes);
router.use("/users", userRoutes);
router.use("/settings", settingsRoutes);
router.use("/upload", uploadRoutes);
router.use("/admin", adminRoutes);
router.use("/contact", contactRoutes);

export default router;
