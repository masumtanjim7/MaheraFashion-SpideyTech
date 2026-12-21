import { Category, Product } from "../models/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { slugify } from "../utils/slugify.js";
import { deleteFromCloudinary } from "../services/cloudinary.service.js";

// GET /api/v1/categories
export const getCategories = asyncHandler(async (req, res) => {
  const filter = req.query.includeInactive === "true" ? {} : { isActive: true };
  const [categories, counts] = await Promise.all([
    Category.find(filter).sort({ createdAt: 1 }).lean(),
    Product.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]),
  ]);

  const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  const data = categories.map((c) => ({ ...c, productCount: countMap[String(c._id)] || 0 }));

  res.json({ success: true, data });
});

// POST /api/v1/categories
export const createCategory = asyncHandler(async (req, res) => {
  const { name, description, image, isActive = true } = req.body;
  if (!name?.trim()) throw new ApiError(400, "Category name is required");

  const slug = slugify(name);
  const exists = await Category.findOne({ $or: [{ name: name.trim() }, { slug }] });
  if (exists) throw new ApiError(409, "Category with this name already exists");

  const category = await Category.create({
    name: name.trim(),
    slug,
    description: description?.trim() || "",
    image: image || null,
    isActive,
  });

  res.status(201).json({ success: true, data: category });
});

// PUT /api/v1/categories/:id
export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, "Category not found");

  const { name, description, image, isActive } = req.body;

  if (name !== undefined && name.trim()) {
    category.name = name.trim();
    category.slug = slugify(name);
  }
  if (description !== undefined) category.description = description;
  if (isActive !== undefined) category.isActive = Boolean(isActive);

  // Image change hole purono Cloudinary image delete kora
  if (image !== undefined) {
    const oldPublicId = category.image?.publicId;
    const newPublicId = image?.publicId;
    if (oldPublicId && oldPublicId !== newPublicId) {
      deleteFromCloudinary(oldPublicId);
    }
    category.image = image;
  }

  await category.save();
  res.json({ success: true, data: category });
});

// DELETE /api/v1/categories/:id
export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, "Category not found");

  const linkedProducts = await Product.countDocuments({ category: category._id });
  if (linkedProducts > 0) {
    throw new ApiError(
      400,
      `Cannot delete: ${linkedProducts} product(s) still belong to this category. Reassign or delete them first.`
    );
  }

  if (category.image?.publicId) {
    await deleteFromCloudinary(category.image.publicId);
  }
  await category.deleteOne();
  res.json({ success: true, message: "Category deleted" });
});
