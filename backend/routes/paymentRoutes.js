
import express from "express";

import {
  createRazorpayOrder,
  verifyRazorpayPayment,
} from "../controllers/paymentController.js";

import {
  protect,
  allowRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/create-order",
  protect,
  allowRoles("customer"),
  createRazorpayOrder
);

router.post(
  "/verify",
  protect,
  allowRoles("customer"),
  verifyRazorpayPayment
);

export default router;
