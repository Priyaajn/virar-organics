
import express from "express";

import {
  createBulkEnquiry,
  getLeads,
  updateLead,
} from "../controllers/leadController.js";

import {
  protect,
  allowRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public customer bulk enquiry
router.post("/bulk-enquiry", createBulkEnquiry);

// Only Admin and Sales Executive can access CRM leads
router.get("/", protect, allowRoles("admin", "sales"), getLeads);

router.put("/:id", protect, allowRoles("admin", "sales"), updateLead);

export default router;
