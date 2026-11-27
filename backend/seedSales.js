
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";

async function seedSales() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const name = process.env.SALES_NAME;
    const email = process.env.SALES_EMAIL?.toLowerCase();
    const phone = process.env.SALES_PHONE;
    const password = process.env.SALES_PASSWORD;

    if (!name || !email || !phone || !password) {
      throw new Error("Please configure all SALES_* values in backend/.env");
    }

    if (password.length < 6) {
      throw new Error("Sales password must contain at least 6 characters");
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      if (existingUser.role === "sales") {
        console.log("Sales account already exists. No changes made.");
      } else {
        throw new Error("This email already belongs to another account.");
      }
    } else {
      const hashedPassword = await bcrypt.hash(password, 12);

      await User.create({
        name,
        email,
        phone,
        password: hashedPassword,
        role: "sales",
        isActive: true,
      });

      console.log("Sales Executive account created successfully!");
    }
  } catch (error) {
    console.error("Sales account setup failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedSales();
