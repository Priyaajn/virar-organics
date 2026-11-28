
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const name = process.env.ADMIN_NAME?.trim();
    const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
    const password = process.env.ADMIN_PASSWORD;
    const phone = process.env.ADMIN_PHONE;

    if (!name || !email || !password || !phone) {
      throw new Error(
        "Please configure all ADMIN variables in backend/.env"
      );
    }

    if (password.length < 8) {
      throw new Error(
        "Admin password must contain at least 8 characters"
      );
    }

    if (!/^\d{10}$/.test(phone)) {
      throw new Error(
        "ADMIN_PHONE must contain exactly 10 digits"
      );
    }

    // Always create a fresh hash from the current .env password.
    const hashedPassword = await bcrypt.hash(password, 12);

    const existingAdmin = await User.findOne({ email });

    if (existingAdmin) {
      if (existingAdmin.role !== "admin") {
        throw new Error(
          "This email already belongs to a non-admin account."
        );
      }

      // Update the existing Admin account.
      existingAdmin.name = name;
      existingAdmin.phone = phone;
      existingAdmin.password = hashedPassword;
      existingAdmin.isActive = true;

      await existingAdmin.save();

      console.log("Admin account updated successfully.");
    } else {
      // Create a new Admin account if this email doesn't exist.
      await User.create({
        name,
        email,
        phone,
        password: hashedPassword,
        role: "admin",
        isActive: true,
      });

      console.log("Admin account created successfully.");
    }

    console.log("Admin email:", email);
    console.log("Admin setup completed.");
  } catch (error) {
    console.error("Admin seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

seedAdmin();
