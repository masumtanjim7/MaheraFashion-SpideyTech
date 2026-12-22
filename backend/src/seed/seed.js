/**
 * Demo data seeder
 *   npm run seed           -> purono data muche notun demo data insert
 *   npm run seed:destroy   -> shob demo data delete
 */
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { User, Category, Product, Order } from "../models/index.js";
import { slugify } from "../utils/slugify.js";

const img = (text, bg = "f5e6e8", fg = "8a2846") => ({
  url: `https://placehold.co/600x800/${bg}/${fg}/png?text=${encodeURIComponent(text)}`,
  publicId: null,
});

const categoriesData = [
  { name: "Saree", description: "Jamdani, Katan, Silk, and Cotton sarees" },
  { name: "Three Piece", description: "Unstitched and stitched three-piece sets" },
  { name: "Kurti", description: "Everyday and festive kurtis" },
  { name: "Abaya", description: "Elegant modest abaya collection" },
  { name: "Hijab", description: "Georgette, Jersey, and Chiffon hijabs" },
  { name: "Lehenga", description: "Bridal and party wear lehengas" },
  { name: "Accessories", description: "Jewellery, bags, and fashion accessories" },
];

// [name, category, price, discountPrice, stock, fabric, colors, sizes, featured]
const productsData = [
  ["Dhakai Jamdani Saree - Royal Blue", "Saree", 8500, 7650, 12, "Cotton Jamdani", ["Royal Blue", "Gold"], [], true],
  ["Rajshahi Silk Saree - Maroon", "Saree", 6200, null, 8, "Pure Silk", ["Maroon"], [], true],
  ["Tangail Cotton Saree - Off White", "Saree", 2200, 1890, 25, "Cotton", ["Off White", "Red"], [], false],
  ["Katan Benarasi Saree - Red", "Saree", 14500, 12999, 5, "Katan", ["Red", "Golden"], [], true],

  ["Embroidered Lawn Three Piece", "Three Piece", 3200, 2799, 30, "Lawn", ["Mint", "Peach"], ["S", "M", "L", "XL"], true],
  ["Georgette Party Three Piece", "Three Piece", 4800, null, 15, "Georgette", ["Black", "Wine"], ["M", "L", "XL"], false],
  ["Printed Cotton Three Piece", "Three Piece", 1850, 1599, 40, "Cotton", ["Yellow", "Sky Blue"], ["S", "M", "L", "XL", "XXL"], false],

  ["Block Print Cotton Kurti", "Kurti", 1250, 990, 50, "Cotton", ["Indigo", "White"], ["S", "M", "L", "XL"], false],
  ["Chikankari Long Kurti", "Kurti", 2400, null, 20, "Georgette", ["White", "Pink"], ["M", "L", "XL"], true],
  ["Linen A-Line Kurti", "Kurti", 1650, 1450, 35, "Linen", ["Beige", "Olive"], ["S", "M", "L"], false],

  ["Dubai Style Nida Abaya", "Abaya", 3800, 3400, 18, "Nida", ["Black"], ["52", "54", "56", "58"], true],
  ["Embroidered Front Open Abaya", "Abaya", 4500, null, 10, "Crepe", ["Navy", "Black"], ["54", "56", "58"], false],

  ["Premium Georgette Hijab", "Hijab", 450, 390, 100, "Georgette", ["Black", "Nude", "Grey", "Maroon"], [], false],
  ["Jersey Instant Hijab", "Hijab", 550, null, 80, "Jersey", ["Black", "Navy", "Brown"], [], false],

  ["Bridal Lehenga - Crimson Red", "Lehenga", 28000, 25500, 3, "Velvet", ["Crimson Red"], ["M", "L"], true],
  ["Party Wear Net Lehenga", "Lehenga", 12500, 10999, 6, "Net", ["Pastel Pink", "Lilac"], ["S", "M", "L"], false],

  ["Kundan Jewellery Set", "Accessories", 2800, 2450, 22, null, ["Gold"], [], false],
  ["Handmade Jute Tote Bag", "Accessories", 750, null, 45, "Jute", ["Natural"], [], false],
];

const descriptionFor = (name, fabric) =>
  `${name} — from the exclusive Mahera Fashion collection. ${
    fabric ? `Crafted from premium ${fabric} fabric, offering ` : "Designed for "
  }lasting comfort and timeless elegance for any occasion.`;

const importData = async () => {
  await destroyData(false);

  // ---------- Users ----------
  const admin = await User.create({
    name: "Mahera Admin",
    email: "admin@maherafashion.com",
    password: "Admin@123",
    phone: "01700000000",
    role: "admin",
    isVerified: true,
  });

  const customers = await User.create([
    {
      name: "Nusrat Jahan",
      email: "nusrat@example.com",
      password: "User@123",
      phone: "01711111111",
      isVerified: true,
      addresses: [
        { fullName: "Nusrat Jahan", phone: "01711111111", division: "Dhaka", district: "Dhaka", area: "Dhanmondi", addressLine: "House 12, Road 5", isDefault: true },
      ],
    },
    {
      name: "Fatema Akter",
      email: "fatema@example.com",
      password: "User@123",
      phone: "01822222222",
      isVerified: true,
      addresses: [
        { fullName: "Fatema Akter", phone: "01822222222", division: "Chattogram", district: "Chattogram", area: "GEC", addressLine: "Flat 4B, CDA Avenue", isDefault: true },
      ],
    },
  ]);

  // ---------- Categories ----------
  const categories = await Category.create(
    categoriesData.map((c) => ({ ...c, slug: slugify(c.name), image: img(c.name) }))
  );
  const catMap = Object.fromEntries(categories.map((c) => [c.name, c._id]));

  // ---------- Products ----------
  const products = await Product.create(
    productsData.map(([name, cat, price, discountPrice, stock, fabric, colors, sizes, isFeatured], i) => ({
      name,
      slug: slugify(name),
      description: descriptionFor(name, fabric),
      category: catMap[cat],
      price,
      discountPrice,
      stock,
      fabric: fabric ?? undefined,
      colors,
      sizes,
      isFeatured,
      sku: `MF-${cat.slice(0, 3).toUpperCase()}-${String(i + 1).padStart(3, "0")}`,
      tags: [cat.toLowerCase(), ...(fabric ? [fabric.toLowerCase()] : [])],
      images: [img(name), img(`${cat} - 2`, "fdf2f4", "5c1a30")],
      ratings: { average: +(3.8 + Math.random() * 1.2).toFixed(1), count: Math.floor(Math.random() * 120) },
      sold: Math.floor(Math.random() * 200),
    }))
  );

  // ---------- Orders ----------
  const makeOrder = (user, picks, extra = {}) => {
    const items = picks.map(([idx, qty, size, color]) => {
      const p = products[idx];
      return {
        product: p._id,
        name: p.name,
        image: p.images[0]?.url,
        price: p.discountPrice ?? p.price,
        quantity: qty,
        size,
        color: color ?? p.colors[0],
      };
    });
    const subtotal = items.reduce((s, it) => s + it.price * it.quantity, 0);
    const addr = user.addresses[0];
    const shippingFee = addr.district === "Dhaka" ? 60 : 120;
    return {
      user: user._id,
      items,
      shippingAddress: {
        fullName: addr.fullName, phone: addr.phone, division: addr.division,
        district: addr.district, area: addr.area, addressLine: addr.addressLine,
      },
      subtotal,
      shippingFee,
      total: subtotal + shippingFee,
      ...extra,
    };
  };

  await Order.create([
    makeOrder(customers[0], [[0, 1], [12, 3, undefined, "Black"]], { orderStatus: "delivered", paymentStatus: "paid", paymentMethod: "bkash" }),
    makeOrder(customers[0], [[4, 1, "M"]], { orderStatus: "processing" }),
    makeOrder(customers[1], [[10, 1, "56"], [13, 2]], { orderStatus: "shipped", paymentMethod: "cod" }),
    makeOrder(customers[1], [[14, 1, "M"]], { orderStatus: "pending", paymentMethod: "card", paymentStatus: "paid" }),
  ]);

  console.log("✅ Demo data imported:");
  console.log(`   Users: ${1 + customers.length} | Categories: ${categories.length} | Products: ${products.length} | Orders: 4`);
  console.log(`   Admin login -> ${admin.email} / Admin@123`);
  console.log("   User login  -> nusrat@example.com / User@123");
};

const destroyData = async (log = true) => {
  await Promise.all([Order.deleteMany(), Product.deleteMany(), Category.deleteMany(), User.deleteMany()]);
  if (log) console.log("🗑️  All demo data destroyed");
};

const run = async () => {
  await connectDB();
  try {
    if (process.argv.includes("--destroy")) await destroyData();
    else await importData();
  } catch (err) {
    console.error("❌ Seeding failed:", err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();
