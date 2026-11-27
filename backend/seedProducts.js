
import dotenv from "dotenv";
import mongoose from "mongoose";
import Product from "./models/Product.js";

dotenv.config();

const products = [
  {
    name: "Organic Turmeric Powder",
    slug: "organic-turmeric-powder",
    description: "Pure organic turmeric powder, rich in natural curcumin.",
    category: "Spices",
    price: 120,
    stock: 50,
    isFeatured: true,
  },
  {
    name: "Organic Red Chilli Powder",
    slug: "organic-red-chilli-powder",
    description: "Naturally processed red chilli powder.",
    category: "Spices",
    price: 140,
    stock: 40,
  },
  {
    name: "Organic Black Pepper",
    slug: "organic-black-pepper",
    description: "Premium quality whole black pepper.",
    category: "Spices",
    price: 220,
    stock: 35,
  },
  {
    name: "Organic Raw Honey",
    slug: "organic-raw-honey",
    description: "Natural raw honey with no added sugar.",
    category: "Honey",
    price: 280,
    stock: 25,
    isFeatured: true,
  },
  {
    name: "Organic Coconut Oil",
    slug: "organic-coconut-oil",
    description: "Pure cold-pressed coconut oil.",
    category: "Oils",
    price: 350,
    stock: 30,
  },
  {
    name: "Organic Green Gram",
    slug: "organic-green-gram",
    description: "Naturally grown green gram pulses.",
    category: "Pulses",
    price: 110,
    stock: 45,
  },
  {
    name: "Organic Brown Rice",
    slug: "organic-brown-rice",
    description: "Nutritious whole-grain organic brown rice.",
    category: "Grains",
    price: 160,
    stock: 40,
  },
  {
    name: "Organic Jaggery",
    slug: "organic-jaggery",
    description: "Traditional naturally prepared jaggery.",
    category: "Sweeteners",
    price: 90,
    stock: 50,
  },
  {
    name: "Organic Cashew Nuts",
    slug: "organic-cashew-nuts",
    description: "Premium quality whole cashew nuts.",
    category: "Dry Fruits",
    price: 450,
    stock: 20,
  },
  {
    name: "Organic Almonds",
    slug: "organic-almonds",
    description: "Premium quality natural almonds.",
    category: "Dry Fruits",
    price: 520,
    stock: 20,
  },
];

const seedProducts = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    await Product.deleteMany({});
    await Product.insertMany(products);

    console.log("10 products inserted successfully!");
  } catch (error) {
    console.error("Product seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedProducts();
