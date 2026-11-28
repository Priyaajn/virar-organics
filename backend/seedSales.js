
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";

async function seedSales() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const name = process.env.SALES_NAME?.trim();
    const email = process.env.SALES_EMAIL?.toLowerCase().trim();
    const phone = process.env.SALES_PHONE?.trim();
    const password = process.env.SALES_PASSWORD;

    if (!name || !email || !phone || !password) {
      throw new Error(
        "Please configure all SALES_* values in backend/.env"
      );
    }

    if (password.length < 8) {
      throw new Error(
        "Sales password must contain at least 8 characters"
      );
    }

    if (!/^\d{10}$/.test(phone)) {
      throw new Error(
        "SALES_PHONE must contain exactly 10 digits"
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      if (existingUser.role !== "sales") {
        throw new Error(
          "This email already belongs to another account."
        );
      }

      // Update existing Sales Executive account.
      existingUser.name = name;
      existingUser.phone = phone;
      existingUser.password = hashedPassword;
      existingUser.isActive = true;

      await existingUser.save();

      console.log(
        "Sales Executive account updated successfully!"
      );
    } else {
      // Create a new Sales Executive account.
      await User.create({
        name,
        email,
        phone,
        password: hashedPassword,
        role: "sales",
        isActive: true,
      });

      console.log(
        "Sales Executive account created successfully!"
      );
    }

    console.log("Sales email:", email);
    console.log("Sales account setup completed.");
  } catch (error) {
    console.error(
      "Sales account setup failed:",
      error.message
    );

    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

seedSales();
