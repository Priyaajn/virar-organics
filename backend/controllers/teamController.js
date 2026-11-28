
import bcrypt from "bcryptjs";
import User from "../models/User.js";

// Get all sales executives
export const getTeamMembers = async (req, res) => {
  try {
    const members = await User.find({ role: "sales" })
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: members.length,
      members,
    });
  } catch (error) {
    console.error("Get team members error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch team members",
    });
  }
};

// Create a sales executive
export const createTeamMember = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name?.trim() || !email?.trim() || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (!/^\d{10}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit phone number",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const member = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone,
      password: hashedPassword,
      role: "sales",
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: "Sales Executive created successfully",
      member: {
        _id: member._id,
        name: member.name,
        email: member.email,
        phone: member.phone,
        role: member.role,
        isActive: member.isActive,
      },
    });
  } catch (error) {
    console.error("Create team member error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create Sales Executive",
    });
  }
};

// Activate or deactivate a sales executive
export const updateTeamMemberStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "A valid account status is required",
      });
    }

    const member = await User.findOneAndUpdate(
      { _id: id, role: "sales" },
      { $set: { isActive } },
      { new: true, runValidators: true }
    ).select("-password");

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Sales Executive not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Sales Executive ${isActive ? "activated" : "deactivated"} successfully`,
      member,
    });
  } catch (error) {
    console.error("Update team member error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update team member",
    });
  }
};
