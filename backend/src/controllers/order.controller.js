import crypto from "crypto";
import { Order, Product, SiteSettings, User } from "../models/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { setAuthCookies } from "../utils/jwt.js";
import { sendOrderConfirmationEmail } from "../services/email.service.js";

// POST /api/v1/orders
export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod = "cod", paymentProof, note, email, password } = req.body;

  if (!Array.isArray(items) || !items.length) {
    throw new ApiError(400, "Cart is empty");
  }
  if (!shippingAddress?.fullName || !shippingAddress?.phone || !shippingAddress?.addressLine) {
    throw new ApiError(400, "Full name, phone, and address are required");
  }
  if ((paymentMethod === "bkash" || paymentMethod === "nagad") && !paymentProof?.transactionId?.trim() && !paymentProof?.screenshot?.url) {
    throw new ApiError(400, `Please provide your ${paymentMethod.toUpperCase()} Transaction ID or payment screenshot`);
  }

  // Server-side price & stock verification
  const verifiedItems = [];
  let subtotal = 0;

  for (const item of items) {
    const product = await Product.findById(item.product);
    if (!product || !product.isActive) {
      throw new ApiError(400, `Product "${item.name || item.product}" is no longer available`);
    }
    const qty = Math.max(1, Number(item.quantity) || 1);
    if (product.stock < qty) {
      throw new ApiError(400, `Only ${product.stock} left in stock for "${product.name}"`);
    }
    const unitPrice = product.discountPrice ?? product.price;
    subtotal += unitPrice * qty;
    verifiedItems.push({
      product: product._id,
      name: product.name,
      image: product.images[0]?.url || "",
      price: unitPrice,
      quantity: qty,
      size: item.size || undefined,
      color: item.color || undefined,
    });
  }

  // Auto-create or link customer account on checkout
  let orderUser = req.user || null;
  let accountStatus = orderUser ? "existing_logged_in" : "guest";
  let tempPassword = null;
  let targetEmail = orderUser?.email || (email ? email.trim().toLowerCase() : "");

  if (!orderUser && targetEmail) {
    const existing = await User.findOne({ email: targetEmail });
    if (existing) {
      orderUser = existing;
      accountStatus = "linked_existing";
    } else {
      const chosenPass = password && String(password).length >= 6 ? String(password) : null;
      tempPassword = chosenPass ? null : crypto.randomBytes(4).toString("hex"); // 8-char easy temp password
      const newUser = await User.create({
        name: shippingAddress.fullName.trim(),
        email: targetEmail,
        phone: shippingAddress.phone.trim(),
        password: chosenPass || tempPassword,
        isVerified: true,
        addresses: [
          {
            label: "Home",
            fullName: shippingAddress.fullName.trim(),
            phone: shippingAddress.phone.trim(),
            division: shippingAddress.division || "",
            district: shippingAddress.district || "",
            area: shippingAddress.area || "",
            addressLine: shippingAddress.addressLine.trim(),
            isDefault: true,
          },
        ],
      });
      setAuthCookies(res, newUser);
      orderUser = newUser;
      accountStatus = "created";
    }
  } else if (orderUser && (!orderUser.addresses || orderUser.addresses.length === 0)) {
    // Save first shipping address to logged-in user's profile
    orderUser.addresses.push({
      label: "Home",
      fullName: shippingAddress.fullName.trim(),
      phone: shippingAddress.phone.trim(),
      division: shippingAddress.division || "",
      district: shippingAddress.district || "",
      area: shippingAddress.area || "",
      addressLine: shippingAddress.addressLine.trim(),
      isDefault: true,
    });
    await orderUser.save();
  }

  // Shipping fee from SiteSettings
  const settings = await SiteSettings.findOne({ key: "default" }).lean();
  const insideDhaka = settings?.shipping?.insideDhaka ?? 60;
  const outsideDhaka = settings?.shipping?.outsideDhaka ?? 120;
  const freeThreshold = settings?.shipping?.freeShippingThreshold ?? 5000;

  const isDhaka = (shippingAddress.district || "").toLowerCase().includes("dhaka");
  const shippingFee = freeThreshold > 0 && subtotal >= freeThreshold ? 0 : isDhaka ? insideDhaka : outsideDhaka;

  const order = await Order.create({
    user: orderUser?._id ?? null,
    items: verifiedItems,
    shippingAddress,
    paymentMethod,
    paymentProof:
      paymentMethod === "bkash" || paymentMethod === "nagad"
        ? {
            senderNumber: paymentProof?.senderNumber?.trim() || "",
            transactionId: paymentProof?.transactionId?.trim() || "",
            screenshot: paymentProof?.screenshot?.url ? paymentProof.screenshot : null,
          }
        : undefined,
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
    note: note || undefined,
  });

  // Update stock & sold count
  await Promise.all(
    verifiedItems.map((it) =>
      Product.findByIdAndUpdate(it.product, {
        $inc: { stock: -it.quantity, sold: it.quantity },
      })
    )
  );

  // Send order confirmation (+ welcome account credentials if newly created) via Nodemailer
  if (targetEmail) {
    sendOrderConfirmationEmail({
      to: targetEmail,
      order,
      accountCreated: accountStatus === "created",
      tempPassword,
    }).catch((err) => console.warn("Order confirmation email failed:", err.message));
  }

  res.status(201).json({
    success: true,
    data: order,
    accountStatus,
    email: targetEmail || null,
  });
});

// GET /api/v1/orders/my (Logged-in customer's orders)
export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: orders });
});

// POST /api/v1/orders/track (Public tracking by orderNumber + phone)
export const trackOrder = asyncHandler(async (req, res) => {
  const { orderNumber, phone } = req.body;
  if (!orderNumber?.trim() || !phone?.trim()) {
    throw new ApiError(400, "Order number and phone number are required");
  }

  const cleanPhone = (p) => String(p || "").replace(/\D/g, "").slice(-10);
  const order = await Order.findOne({ orderNumber: orderNumber.trim().toUpperCase() }).lean();

  if (!order || cleanPhone(order.shippingAddress?.phone) !== cleanPhone(phone)) {
    throw new ApiError(404, "Order not found. Please check your Order Number and Phone Number.");
  }

  res.json({ success: true, data: order });
});

// GET /api/v1/orders (Admin)
export const getOrders = asyncHandler(async (req, res) => {
  const { status, paymentStatus, search } = req.query;
  const filter = {};
  if (status) filter.orderStatus = status;
  if (paymentStatus) filter.paymentStatus = paymentStatus;
  if (search) {
    filter.$or = [
      { orderNumber: { $regex: search, $options: "i" } },
      { "shippingAddress.fullName": { $regex: search, $options: "i" } },
      { "shippingAddress.phone": { $regex: search, $options: "i" } },
    ];
  }

  const orders = await Order.find(filter)
    .populate("user", "name email phone")
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, data: orders });
});

// GET /api/v1/orders/:id (Admin - single order for invoice/details)
export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate("user", "name email phone").lean();
  if (!order) throw new ApiError(404, "Order not found");
  res.json({ success: true, data: order });
});

// PATCH /api/v1/orders/:id
export const updateOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, "Order not found");

  const { orderStatus, paymentStatus, note, courier } = req.body;
  if (orderStatus !== undefined) order.orderStatus = orderStatus;
  if (paymentStatus !== undefined) order.paymentStatus = paymentStatus;
  if (note !== undefined) order.note = note;
  if (courier !== undefined) {
    order.courier = {
      provider: courier.provider ?? order.courier?.provider ?? "",
      consignmentId: courier.consignmentId ?? order.courier?.consignmentId ?? "",
      trackingCode: courier.trackingCode ?? order.courier?.trackingCode ?? "",
      note: courier.note ?? order.courier?.note ?? "",
    };
  }

  await order.save();
  const populated = await order.populate("user", "name email phone");
  res.json({ success: true, data: populated });
});

// DELETE /api/v1/orders/:id
export const deleteOrder = asyncHandler(async (req, res) => {
  const order = await Order.findByIdAndDelete(req.params.id);
  if (!order) throw new ApiError(404, "Order not found");
  res.json({ success: true, message: "Order deleted" });
});
