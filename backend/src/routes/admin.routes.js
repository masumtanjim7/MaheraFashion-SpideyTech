import { Router } from "express";
import { protect, requireAdmin } from "../middlewares/auth.middleware.js";
import { getDashboardStats } from "../controllers/admin.controller.js";

const router = Router();

router.get("/stats", protect, requireAdmin, getDashboardStats);

export default router;
