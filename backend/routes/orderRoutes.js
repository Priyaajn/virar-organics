
import express from "express";

import {
  createOrder,
  getMyOrders,
  getAllOrders,
  cancelMyOrder,
  updateOrderStatus,
} from "../controllers/orderController.js";

import { protect, allowRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Customer routes
router.post("/", protect, allowRoles("customer"), createOrder);
router.get("/my-orders", protect, allowRoles("customer"), getMyOrders);
router.patch("/:id/cancel", protect, allowRoles("customer"), cancelMyOrder);

// Admin routes
router.get("/admin/all", protect, allowRoles("admin"), getAllOrders);
router.patch("/:id/status", protect, allowRoles("admin"), updateOrderStatus);

export default router;
