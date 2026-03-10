import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";
import { users, products } from "./schema";
import path from "path";
import bcrypt from "bcryptjs";

const client = createClient({
  url: `file:${path.join(process.cwd(), "store.db")}`,
});
const db = drizzle(client, { schema });

async function seed() {
  console.log("Seeding database...");

  // Seed test user
  const hashedPassword = await bcrypt.hash("TestPass123", 10);
  await db.insert(users)
    .values({
      email: "test@example.com",
      password: hashedPassword,
      name: "Test User",
    })
    .onConflictDoNothing();

  // Seed products
  const sampleProducts = [
    {
      name: "Wireless Headphones",
      description: "Premium over-ear headphones with noise cancellation and 30-hour battery life.",
      price: 79.99,
      stock: 50,
      imageUrl: null,
    },
    {
      name: "Mechanical Keyboard",
      description: "Compact 75% layout with tactile switches and RGB backlighting.",
      price: 129.99,
      stock: 30,
      imageUrl: null,
    },
    {
      name: "USB-C Hub",
      description: "7-in-1 hub with HDMI, USB-A, SD card reader, and 100W PD charging.",
      price: 34.99,
      stock: 75,
      imageUrl: null,
    },
    {
      name: "Laptop Stand",
      description: "Adjustable aluminum stand for laptops up to 17 inches.",
      price: 49.99,
      stock: 40,
      imageUrl: null,
    },
    {
      name: "Webcam HD",
      description: "1080p full HD webcam with built-in microphone and auto-focus.",
      price: 59.99,
      stock: 25,
      imageUrl: null,
    },
    {
      name: "Mouse Pad XL",
      description: "Extra-large desk mat with anti-slip base, 90x40cm.",
      price: 19.99,
      stock: 100,
      imageUrl: null,
    },
    {
      name: "LED Desk Lamp",
      description: "Dimmable LED lamp with USB charging port and 5 color temperatures.",
      price: 39.99,
      stock: 60,
      imageUrl: null,
    },
    {
      name: "Portable SSD 1TB",
      description: "USB 3.2 Gen 2 external SSD with read speeds up to 1050 MB/s.",
      price: 89.99,
      stock: 20,
      imageUrl: null,
    },
    {
      name: "Ergonomic Mouse",
      description: "Vertical design ergonomic wireless mouse with 6 programmable buttons.",
      price: 44.99,
      stock: 0,
      imageUrl: null,
    },
    {
      name: "Cable Management Kit",
      description: "Complete kit with velcro ties, clips, and cable sleeves for a tidy desk.",
      price: 12.99,
      stock: 200,
      imageUrl: null,
    },
  ];

  for (const product of sampleProducts) {
    await db.insert(products).values(product).onConflictDoNothing();
  }

  console.log("Seeding complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
