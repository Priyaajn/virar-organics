
import express from "express";

import {
  getTeamMembers,
  createTeamMember,
  updateTeamMemberStatus,
} from "../controllers/teamController.js";

import {
  protect,
  allowRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Only Admin can view team members
router.get("/", protect, allowRoles("admin"), getTeamMembers);

// Only Admin can create Sales Executive accounts
router.post("/", protect, allowRoles("admin"), createTeamMember);

// Only Admin can activate or deactivate Sales Executive accounts
router.patch("/:id/status", protect, allowRoles("admin"), updateTeamMemberStatus);

export default router;
