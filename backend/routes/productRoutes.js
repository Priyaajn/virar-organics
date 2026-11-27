
import express from "express";

import {
  getProducts,
  getProductById,
  getAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";

import {
  protect,
  allowRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public customer routes
router.get("/", getProducts);
router.get("/admin/all", protect, allowRoles("admin"), getAdminProducts);

// Admin-only product management
router.post("/", protect, allowRoles("admin"), createProduct);
router.put("/:id", protect, allowRoles("admin"), updateProduct);
router.delete("/:id", protect, allowRoles("admin"), deleteProduct);

// Keep the dynamic ID route after the fixed /admin/all route
router.get("/:id", getProductById);

export default router;
