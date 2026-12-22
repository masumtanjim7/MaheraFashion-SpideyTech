import { Product, Category } from "../models/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { slugify } from "../utils/slugify.js";
import { deleteFromCloudinary } from "../services/cloudinary.service.js";

const SORTS = {
  newest: { createdAt: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  popular: { sold: -1 },
  rating: { "ratings.average": -1 },
};

/**
 * GET /api/v1/products
 * Query: ?category=saree&featured=true&search=silk&minPrice=&maxPrice=&sort=newest&page=1&limit=12&includeInactive=true
 */
export const getProducts = asyncHandler(async (req, res) => {
  const { category, featured, search, minPrice, maxPrice, sort = "newest", includeInactive, ids } = req.query;
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 12));

  const filter = includeInactive === "true" ? {} : { isActive: true };

  if (ids) {
    const idList = String(ids)
      .split(",")
      .map((s) => s.trim())
      .filter((s) => /^[0-9a-fA-F]{24}$/.test(s));
    if (!idList.length) return res.json({ success: true, data: [], pagination: { page, limit, total: 0, pages: 0 } });
    filter._id = { $in: idList };
  }

  if (category) {
    const cat = await Category.findOne({ $or: [{ slug: category }, ...(category.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: category }] : [])] })
      .select("_id")
      .lean();
    if (!cat) return res.json({ success: true, data: [], pagination: { page, limit, total: 0, pages: 0 } });
    filter.category = cat._id;
  }
  if (featured === "true") filter.isFeatured = true;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { sku: { $regex: search, $options: "i" } },
      { tags: { $regex: search, $options: "i" } },
    ];
  }
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name slug")
      .sort(SORTS[sort] ?? SORTS.newest)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: products,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

// GET /api/v1/products/id/:id
export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate("category", "name slug").lean();
  if (!product) throw new ApiError(404, "Product not found");
  res.json({ success: true, data: product });
});

// GET /api/v1/products/:slug
export const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true })
    .populate("category", "name slug")
    .lean();
  if (!product) throw new ApiError(404, "Product not found");
  res.json({ success: true, data: product });
});

// POST /api/v1/products
export const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    category,
    brand,
    price,
    discountPrice,
    images = [],
    sizes = [],
    sizeChart,
    colors = [],
    fabric,
    stock = 0,
    sku,
    tags = [],
    isFeatured = false,
    isActive = true,
  } = req.body;

  if (!name?.trim() || !description?.trim() || !category || price === undefined) {
    throw new ApiError(400, "Name, description, category and price are required");
  }

  let slug = slugify(name);
  const existing = await Product.findOne({ slug }).select("_id").lean();
  if (existing) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;

  const product = await Product.create({
    name: name.trim(),
    slug,
    description: description.trim(),
    category,
    brand: brand?.trim() || "Mahera Fashion",
    price: Number(price),
    discountPrice: discountPrice !== "" && discountPrice !== null && discountPrice !== undefined ? Number(discountPrice) : null,
    images,
    sizes,
    sizeChart: sizeChart
      ? {
          enabled: Boolean(sizeChart.enabled),
          unit: sizeChart.unit || "inches",
          note: sizeChart.note || "",
          rows: Array.isArray(sizeChart.rows)
            ? sizeChart.rows.filter((r) => r?.size?.trim())
            : [],
        }
      : { enabled: false, unit: "inches", note: "", rows: [] },
    colors,
    fabric: fabric?.trim() || undefined,
    stock: Number(stock) || 0,
    sku: sku?.trim() || undefined,
    tags,
    isFeatured: Boolean(isFeatured),
    isActive: Boolean(isActive),
  });

  const populated = await product.populate("category", "name slug");
  res.status(201).json({ success: true, data: populated });
});

// PUT /api/v1/products/:id
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, "Product not found");

  const {
    name,
    description,
    category,
    brand,
    price,
    discountPrice,
    images,
    sizes,
    sizeChart,
    colors,
    fabric,
    stock,
    sku,
    tags,
    isFeatured,
    isActive,
  } = req.body;

  if (name !== undefined && name.trim() && name.trim() !== product.name) {
    product.name = name.trim();
    let newSlug = slugify(name);
    const conflict = await Product.findOne({ slug: newSlug, _id: { $ne: product._id } }).select("_id").lean();
    if (conflict) newSlug = `${newSlug}-${Date.now().toString(36).slice(-4)}`;
    product.slug = newSlug;
  }
  if (description !== undefined) product.description = description;
  if (category !== undefined) product.category = category;
  if (brand !== undefined) product.brand = brand;
  if (price !== undefined) product.price = Number(price);
  if (discountPrice !== undefined) {
    product.discountPrice = discountPrice !== "" && discountPrice !== null ? Number(discountPrice) : null;
  }
  if (sizes !== undefined) product.sizes = sizes;
  if (sizeChart !== undefined) {
    product.sizeChart = {
      enabled: Boolean(sizeChart.enabled),
      unit: sizeChart.unit || "inches",
      note: sizeChart.note || "",
      rows: Array.isArray(sizeChart.rows)
        ? sizeChart.rows.filter((r) => r?.size?.trim())
        : [],
    };
  }
  if (colors !== undefined) product.colors = colors;
  if (fabric !== undefined) product.fabric = fabric || undefined;
  if (stock !== undefined) product.stock = Number(stock);
  if (sku !== undefined) product.sku = sku?.trim() || undefined;
  if (tags !== undefined) product.tags = tags;
  if (isFeatured !== undefined) product.isFeatured = Boolean(isFeatured);
  if (isActive !== undefined) product.isActive = Boolean(isActive);

  // Removed Cloudinary images cleanup
  if (images !== undefined) {
    const newIds = new Set(images.map((i) => i.publicId).filter(Boolean));
    for (const oldImg of product.images) {
      if (oldImg.publicId && !newIds.has(oldImg.publicId)) {
        deleteFromCloudinary(oldImg.publicId);
      }
    }
    product.images = images;
  }

  await product.save();
  const populated = await product.populate("category", "name slug");
  res.json({ success: true, data: populated });
});

// DELETE /api/v1/products/:id
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, "Product not found");

  await Promise.all(
    product.images.filter((i) => i.publicId).map((i) => deleteFromCloudinary(i.publicId))
  );

  await product.deleteOne();
  res.json({ success: true, message: "Product deleted" });
});
