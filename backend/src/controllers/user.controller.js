import { User, Product } from "../models/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";

// ================= ADMIN =================
// GET /api/v1/users
export const getUsers = asyncHandler(async (req, res) => {
  const { search, role } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
      { phone: { $regex: search, $options: "i" } },
    ];
  }

  const users = await User.find(filter).sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: users });
});

// PATCH /api/v1/users/:id
export const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, "User not found");

  const { role, isBlocked, isVerified } = req.body;
  if (role !== undefined && ["user", "admin"].includes(role)) user.role = role;
  if (isBlocked !== undefined) user.isBlocked = Boolean(isBlocked);
  if (isVerified !== undefined) user.isVerified = Boolean(isVerified);

  await user.save();
  res.json({ success: true, data: user });
});

// ================= CUSTOMER ACCOUNT =================
// PATCH /api/v1/users/me/profile
export const updateMyProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(404, "User not found");

  if (name?.trim()) user.name = name.trim();
  if (phone !== undefined) user.phone = phone.trim();
  await user.save();

  res.json({ success: true, data: user });
});

// POST /api/v1/users/me/addresses
export const addAddress = asyncHandler(async (req, res) => {
  const { label, fullName, phone, division, district, area, addressLine, isDefault } = req.body;
  if (!fullName || !phone || !addressLine) {
    throw new ApiError(400, "Full name, phone, and address line are required");
  }

  const user = await User.findById(req.user._id);
  const makeDefault = Boolean(isDefault) || user.addresses.length === 0;
  if (makeDefault) {
    user.addresses.forEach((a) => {
      a.isDefault = false;
    });
  }

  user.addresses.push({
    label: label || "Home",
    fullName,
    phone,
    division,
    district,
    area,
    addressLine,
    isDefault: makeDefault,
  });

  await user.save();
  res.status(201).json({ success: true, data: user.addresses });
});

// DELETE /api/v1/users/me/addresses/:addressId
export const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.addresses = user.addresses.filter((a) => String(a._id) !== req.params.addressId);
  if (user.addresses.length && !user.addresses.some((a) => a.isDefault)) {
    user.addresses[0].isDefault = true;
  }
  await user.save();
  res.json({ success: true, data: user.addresses });
});

// PATCH /api/v1/users/me/addresses/:addressId/default
export const setDefaultAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.addresses.forEach((a) => {
    a.isDefault = String(a._id) === req.params.addressId;
  });
  await user.save();
  res.json({ success: true, data: user.addresses });
});

// ================= WISHLIST =================
// GET /api/v1/users/me/wishlist
export const getMyWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate({
      path: "wishlist",
      match: { isActive: true },
      populate: { path: "category", select: "name slug" },
    })
    .lean();

  res.json({ success: true, data: user?.wishlist || [] });
});

// POST /api/v1/users/me/wishlist/toggle
export const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  if (!productId) throw new ApiError(400, "productId is required");

  const exists = await Product.exists({ _id: productId });
  if (!exists) throw new ApiError(404, "Product not found");

  const user = await User.findById(req.user._id);
  const idx = user.wishlist.findIndex((id) => String(id) === String(productId));
  let added = false;
  if (idx >= 0) {
    user.wishlist.splice(idx, 1);
  } else {
    user.wishlist.push(productId);
    added = true;
  }
  await user.save();

  res.json({ success: true, data: { added, ids: user.wishlist.map(String) } });
});

// POST /api/v1/users/me/wishlist/sync (merges localStorage IDs on login)
export const syncWishlist = asyncHandler(async (req, res) => {
  const { productIds = [] } = req.body;
  const user = await User.findById(req.user._id);
  const validIds = await Product.find({ _id: { $in: productIds } }).select("_id").lean();

  const merged = new Set([...user.wishlist.map(String), ...validIds.map((p) => String(p._id))]);
  user.wishlist = Array.from(merged);
  await user.save();

  res.json({ success: true, data: { ids: user.wishlist.map(String) } });
});
