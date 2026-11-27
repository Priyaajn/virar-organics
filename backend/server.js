
import dns from "node:dns";
import "dotenv/config";

dns.setServers(["1.1.1.1", "8.8.8.8"]);

import app from "./app.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  let connected = false;

  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      await connectDB();
      connected = true;
      break;
    } catch (error) {
      console.error(`MongoDB connection attempt ${attempt} failed:`, error.message);

      if (attempt < 5) {
        await new Promise((resolve) => setTimeout(resolve, 3000));
      }
    }
  }

  if (!connected) {
    console.error("Could not connect to MongoDB after 5 attempts.");
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`Virar Organics server running on port ${PORT}`);
  });
};

startServer();
