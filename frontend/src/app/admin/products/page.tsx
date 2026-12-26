"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import type { Category, Image as ImgType, Product, SizeChart } from "@/types";
import {
  createProduct,
  deleteProduct,
  getAdminCategories,
  getAdminProducts,
  updateProduct,
  type ProductPayload,
} from "@/services/admin.service";
import { formatPrice } from "@/lib/format";
import ImageUploader from "@/components/admin/ImageUploader";
import SizeChartEditor from "@/components/admin/SizeChartEditor";
import { CloseIcon, StarIcon } from "@/components/ui/Icons";

const DEFAULT_SIZE_CHART: SizeChart = {
  enabled: false,
  unit: "inches",
  note: "Measurements may vary by ±0.5 inch.",
  rows: [],
};

const EMPTY_FORM = {
  name: "",
  description: "",
  category: "",
  brand: "Mahera Fashion",
  price: "",
  discountPrice: "",
  stock: "10",
  sku: "",
  fabric: "",
  sizes: "S, M, L, XL",
  sizeChart: DEFAULT_SIZE_CHART,
  colors: "",
  tags: "",
  isFeatured: false,
  isActive: true,
  images: [] as ImgType[],
};

const splitCsv = (s: string) =>
  s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const showToast = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([
        getAdminProducts({ search, category: catFilter, limit: 100 }),
        getAdminCategories(),
      ]);
      setProducts(pRes.data);
      setCategories(cRes.data);
    } catch (e) {
      showToast("err", e instanceof Error ? e.message : "Failed to load products");
    } finally {
      setLoading(false);
    }
  }, [search, catFilter]);

  useEffect(() => {
    const t = setTimeout(loadData, 200);
    return () => clearTimeout(t);
  }, [loadData]);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, category: categories[0]?._id ?? "" });
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      description: p.description,
      category: p.category?._id ?? "",
      brand: p.brand || "Mahera Fashion",
      price: String(p.price),
      discountPrice: p.discountPrice != null ? String(p.discountPrice) : "",
      stock: String(p.stock),
      sku: p.sku ?? "",
      fabric: p.fabric ?? "",
      sizes: (p.sizes ?? []).join(", "),
      sizeChart: p.sizeChart
        ? {
            enabled: Boolean(p.sizeChart.enabled),
            unit: p.sizeChart.unit || "inches",
            note: p.sizeChart.note || "",
            rows: (p.sizeChart.rows ?? []).map((r) => ({ ...r })),
          }
        : { ...DEFAULT_SIZE_CHART, rows: [] },
      colors: (p.colors ?? []).join(", "),
      tags: (p.tags ?? []).join(", "),
      isFeatured: Boolean(p.isFeatured),
      isActive: p.isActive !== false,
      images: p.images ?? [],
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.category || !form.price) {
      showToast("err", "Name, Category & Price required");
      return;
    }

    setSaving(true);
    const payload: ProductPayload = {
      name: form.name.trim(),
      description: form.description.trim() || `${form.name.trim()} — Mahera Fashion`,
      category: form.category,
      brand: form.brand.trim() || "Mahera Fashion",
      price: Number(form.price),
      discountPrice: form.discountPrice !== "" ? Number(form.discountPrice) : null,
      stock: Number(form.stock) || 0,
      sku: form.sku.trim() || undefined,
      fabric: form.fabric.trim() || undefined,
      sizes: splitCsv(form.sizes),
      sizeChart: form.sizeChart,
      colors: splitCsv(form.colors),
      tags: splitCsv(form.tags),
      isFeatured: form.isFeatured,
      isActive: form.isActive,
      images: form.images,
    };

    try {
      if (editingId) {
        await updateProduct(editingId, payload);
        showToast("ok", "Product updated!");
      } else {
        await createProduct(payload);
        showToast("ok", "Product created!");
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (p: Product, field: "isFeatured" | "isActive") => {
    try {
      const nextVal = field === "isActive" ? p.isActive === false : !p.isFeatured;
      await updateProduct(p._id, { [field]: nextVal });
      setProducts((prev) => prev.map((x) => (x._id === p._id ? { ...x, [field]: nextVal } : x)));
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Update failed");
    }
  };

  const handleDelete = async (p: Product) => {
    if (!confirm(`Delete "${p.name}"? Its images will also be removed from Cloudinary.`)) return;
    try {
      await deleteProduct(p._id);
      setProducts((prev) => prev.filter((x) => x._id !== p._id));
      showToast("ok", "Product deleted");
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Delete failed");
    }
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div
          className={`fixed inset-x-4 bottom-24 z-50 rounded-xl px-4 py-3 text-center text-sm font-medium text-white shadow-lg sm:inset-x-auto sm:right-5 sm:text-left lg:bottom-5 ${
            toast.type === "ok" ? "bg-emerald-600" : "bg-red-600"
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-brand-100 bg-white p-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:p-4">
        <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search product name, SKU..."
            className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600 sm:max-w-xs"
          />
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="w-full rounded-xl border border-brand-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-brand-600 sm:w-auto"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={openAdd}
          className="w-full rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 sm:w-auto"
        >
          + Add Product
        </button>
      </div>

      {/* Mobile App Cards (< md) */}
      <div className="space-y-3 md:hidden">
        {loading ? (
          <div className="glass-surface rounded-2xl p-8 text-center text-sm text-foreground/50">
            Loading products...
          </div>
        ) : !products.length ? (
          <div className="glass-surface rounded-2xl p-8 text-center text-sm text-foreground/50">
            No products found.
          </div>
        ) : (
          products.map((p) => (
            <div key={p._id} className="glass-surface rounded-2xl p-3.5 space-y-3">
              <div className="flex gap-3">
                <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-brand-100">
                  {p.images[0]?.url && (
                    <Image src={p.images[0].url} alt={p.name} fill sizes="64px" className="object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-gold-600">
                    {p.category?.name ?? "Uncategorized"}
                  </p>
                  <h3 className="line-clamp-1 text-sm font-semibold text-foreground">{p.name}</h3>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-sm font-bold text-brand-700">{formatPrice(p.discountPrice ?? p.price)}</span>
                    {p.discountPrice && (
                      <span className="text-xs text-foreground/40 line-through">{formatPrice(p.price)}</span>
                    )}
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        p.stock === 0
                          ? "bg-red-100 text-red-700"
                          : p.stock <= 5
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      Stock: {p.stock}
                    </span>
                    <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-medium text-brand-700">
                      {p.images.length} img
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-brand-100/80 pt-2.5">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleToggle(p, "isFeatured")}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      p.isFeatured ? "bg-gold-500 text-white" : "bg-white/80 text-foreground/60 ring-1 ring-brand-100"
                    }`}
                  >
                    {p.isFeatured && <StarIcon width={10} height={10} />}
                    {p.isFeatured ? "Featured" : "Regular"}
                  </button>
                  <button
                    onClick={() => handleToggle(p, "isActive")}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      p.isActive !== false ? "bg-emerald-100 text-emerald-800" : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {p.isActive !== false ? "Active" : "Hidden"}
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => openEdit(p)}
                    className="rounded-lg bg-brand-700 px-3 py-1.5 text-xs font-semibold text-white active:scale-95"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(p)}
                    className="rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-600 active:scale-95"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table (md+) */}
      <div className="hidden overflow-hidden rounded-2xl border border-brand-100 bg-white md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-brand-100 bg-brand-50/60 text-xs uppercase tracking-wider text-brand-700">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Featured</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-50">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-foreground/50">
                    Loading products...
                  </td>
                </tr>
              ) : !products.length ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-foreground/50">
                    No products found.
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p._id} className="hover:bg-brand-50/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-lg bg-brand-100">
                          {p.images[0]?.url && (
                            <Image src={p.images[0].url} alt={p.name} fill sizes="40px" className="object-cover" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[240px] truncate font-medium text-foreground">{p.name}</p>
                          <p className="text-xs text-foreground/50">
                            {p.sku || "No SKU"} · {p.images.length} img
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-foreground/70">{p.category?.name ?? "—"}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-brand-700">{formatPrice(p.discountPrice ?? p.price)}</p>
                      {p.discountPrice && (
                        <p className="text-xs text-foreground/40 line-through">{formatPrice(p.price)}</p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          p.stock === 0
                            ? "bg-red-100 text-red-700"
                            : p.stock <= 5
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleToggle(p, "isFeatured")}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                          p.isFeatured ? "bg-gold-500 text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                        }`}
                      >
                        {p.isFeatured ? (
                          <>
                            <StarIcon width={11} height={11} />
                            Featured
                          </>
                        ) : (
                          "Regular"
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleToggle(p, "isActive")}
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          p.isActive !== false ? "bg-emerald-100 text-emerald-800" : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        {p.isActive !== false ? "Active" : "Hidden"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          onClick={() => openEdit(p)}
                          className="rounded-lg border border-brand-200 px-3 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-50"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(p)}
                          className="rounded-lg border border-red-200 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Bottom-Sheet Modal (native sheet on mobile, centered on desktop) */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-4">
          <div className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-2xl sm:p-6">
            <div className="mb-5 flex items-center justify-between border-b border-brand-100 pb-3">
              <h2 className="font-serif text-2xl font-semibold text-brand-700">
                {editingId ? "Edit Product" : "Add New Product"}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-foreground/60 hover:bg-brand-50"
              >
                <CloseIcon width={18} height={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Image uploader with optimizer */}
              <ImageUploader
                label="Product Images (Multiple allowed · First image = Primary)"
                value={form.images}
                onChange={(images) => setForm((f) => ({ ...f, images }))}
                multiple
                maxFiles={10}
                folder="products"
                preset="product"
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-foreground/70">Product Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. Dhakai Jamdani Saree - Royal Blue"
                    className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground/70">Category *</label>
                  <select
                    required
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    className="w-full rounded-xl border border-brand-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground/70">Brand</label>
                  <input
                    value={form.brand}
                    onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
                    className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground/70">Regular Price (৳ BDT) *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.price}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                    className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground/70">Discount Price (optional)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.discountPrice}
                    onChange={(e) => setForm((f) => ({ ...f, discountPrice: e.target.value }))}
                    placeholder="Empty if no discount"
                    className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground/70">Stock Quantity *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
                    className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground/70">SKU (optional)</label>
                  <input
                    value={form.sku}
                    onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
                    placeholder="e.g. MF-SAR-019"
                    className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground/70">Fabric</label>
                  <input
                    value={form.fabric}
                    onChange={(e) => setForm((f) => ({ ...f, fabric: e.target.value }))}
                    placeholder="e.g. Pure Silk, Cotton, Nida"
                    className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground/70">Sizes (comma separated)</label>
                  <input
                    value={form.sizes}
                    onChange={(e) => setForm((f) => ({ ...f, sizes: e.target.value }))}
                    placeholder="S, M, L, XL (leave blank if free size)"
                    className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground/70">Colors (comma separated)</label>
                  <input
                    value={form.colors}
                    onChange={(e) => setForm((f) => ({ ...f, colors: e.target.value }))}
                    placeholder="Maroon, Gold, Black"
                    className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                  />
                </div>

                <div className="sm:col-span-2">
                  <SizeChartEditor
                    value={form.sizeChart}
                    onChange={(sizeChart) => setForm((f) => ({ ...f, sizeChart }))}
                    availableSizes={splitCsv(form.sizes)}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground/70">Tags (comma separated)</label>
                  <input
                    value={form.tags}
                    onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
                    placeholder="eid, bridal, jamdani"
                    className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-foreground/70">Description *</label>
                  <textarea
                    required
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    placeholder="Product details, fabric care, occasion..."
                    className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-4 sm:col-span-2 sm:gap-6">
                  <label className="flex cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form.isFeatured}
                      onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))}
                      className="h-4 w-4 accent-brand-700"
                    />
                    Show in Featured Collection
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                      className="h-4 w-4 accent-brand-700"
                    />
                    Active (Visible on store)
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-brand-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-brand-200 px-5 py-2 text-sm font-medium text-foreground/70 hover:bg-brand-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-brand-700 px-6 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-50"
                >
                  {saving ? "Saving..." : editingId ? "Update Product" : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
