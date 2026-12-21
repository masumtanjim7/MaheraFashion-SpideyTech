import { Router } from "express";
import { protect, requireAdmin } from "../middlewares/auth.middleware.js";
import { getSettings, updateSettings } from "../controllers/settings.controller.js";

const router = Router();

router.get("/", getSettings);
router.put("/", protect, requireAdmin, updateSettings);

export default router;
