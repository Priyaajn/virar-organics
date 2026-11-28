
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "./models/User.js";

dotenv.config();

const restoreUsers = async () => {
  try {
    // Use the same MongoDB environment variable as your backend
    await mongoose.connect(process.env.MONGODB_URI);

    const accounts = [
      {
        name: "admin",
        email: "admin@gmail.com",
        phone: "1234567890",
        plainPassword: "admin@123",
        role: "admin",
      },
      {
        name: "Sales Executive",
        email: "sale@gmail.com",
        phone: "1234567890",
        plainPassword: "sale@123",
        role: "sales",
      },
    ];

    for (const account of accounts) {
      const hashedPassword = await bcrypt.hash(
        account.plainPassword,
        12
      );

      await User.findOneAndUpdate(
        { email: account.email },
        {
          $set: {
            name: account.name,
            email: account.email,
            phone: account.phone,
            password: hashedPassword,
            role: account.role,
            isActive: true,
            addresses: [],
          },
        },
        {
          upsert: true,
          new: true,
          runValidators: true,
        }
      );

      console.log(`${account.role} account restored successfully`);
    }

    console.log("Both accounts restored successfully!");
  } catch (error) {
    console.error("Error restoring accounts:", error);
  } finally {
    await mongoose.disconnect();
  }
};

restoreUsers();
