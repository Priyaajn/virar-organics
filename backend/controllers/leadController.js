
import Lead from "../models/Lead.js";

// Create lead from customer bulk enquiry
export const createBulkEnquiry = async (req, res) => {
  try {
    const { name, phone, email, product, quantity, message } = req.body;

    if (!name || !phone || !product || !quantity) {
      return res.status(400).json({
        success: false,
        message: "Name, phone, product and quantity are required",
      });
    }

    if (!/^\d{10}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit phone number",
      });
    }

    const parsedQuantity = Number(quantity);

    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive whole number",
      });
    }

    const lead = await Lead.create({
      name: name.trim(),
      phone,
      email: email || "",
      product: product.trim(),
      quantity: parsedQuantity,
      message: message || "",
    });

    return res.status(201).json({
      success: true,
      message: "Bulk enquiry submitted successfully",
      lead,
    });
  } catch (error) {
    console.error("Create bulk enquiry error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit bulk enquiry",
    });
  }
};

// Get leads for Admin and Sales Executive
export const getLeads = async (req, res) => {
  try {
    const { status, search, followUpsToday } = req.query;
    const filter = {};

    if (status && status !== "All") {
      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { product: { $regex: search, $options: "i" } },
      ];
    }

    if (followUpsToday === "true") {
      const start = new Date();
      start.setHours(0, 0, 0, 0);

      const end = new Date(start);
      end.setDate(end.getDate() + 1);

      filter.followUpDate = { $gte: start, $lt: end };
    }

    const leads = await Lead.find(filter)
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: leads.length,
      leads,
    });
  } catch (error) {
    console.error("Get leads error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch leads",
    });
  }
};

// Update lead status, notes and follow-up date
export const updateLead = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, followUpDate, note } = req.body;

    const lead = await Lead.findById(id);

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      });
    }

    const allowedStatuses = ["New", "Contacted", "Converted", "Lost"];

    if (status !== undefined) {
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid lead status",
        });
      }

      lead.status = status;
    }

    if (followUpDate !== undefined) {
      const parsedDate = followUpDate ? new Date(followUpDate) : null;

      if (parsedDate && Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid follow-up date",
        });
      }

      lead.followUpDate = parsedDate;
    }

    if (note && note.trim()) {
      lead.notes.push({
        text: note.trim(),
        addedBy: req.user._id,
      });
    }

    await lead.save();

    return res.status(200).json({
      success: true,
      message: "Lead updated successfully",
      lead,
    });
  } catch (error) {
    console.error("Update lead error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update lead",
    });
  }
};
