"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import type { Category, Image as ImgType } from "@/types";
import {
  createCategory,
  deleteCategory,
  getAdminCategories,
  updateCategory,
} from "@/services/admin.service";
import ImageUploader from "@/components/admin/ImageUploader";
import { CloseIcon } from "@/components/ui/Icons";

const EMPTY = {
  name: "",
  description: "",
  isActive: true,
  images: [] as ImgType[],
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const showToast = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const loadCategories = useCallback(async () => {
    try {
      const res = await getAdminCategories();
      setCategories(res.data);
    } catch (e) {
      showToast("err", e instanceof Error ? e.message : "Failed to load categories");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getAdminCategories()
      .then((res) => {
        if (active) setCategories(res.data);
      })
      .catch((e) => {
        if (active) showToast("err", e instanceof Error ? e.message : "Failed to load categories");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY);
    setModalOpen(true);
  };

  const openEdit = (c: Category) => {
    setEditingId(c._id);
    setForm({
      name: c.name,
      description: c.description ?? "",
      isActive: c.isActive !== false,
      images: c.image ? [c.image] : [],
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    setSaving(true);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      isActive: form.isActive,
      image: form.images[0] ?? null,
    };

    try {
      if (editingId) {
        await updateCategory(editingId, payload);
        showToast("ok", "Category updated!");
      } else {
        await createCategory(payload);
        showToast("ok", "Category created!");
      }
      setModalOpen(false);
      loadCategories();
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (c: Category) => {
    if (!confirm(`Delete the "${c.name}" category?`)) return;
    try {
      await deleteCategory(c._id);
      setCategories((prev) => prev.filter((x) => x._id !== c._id));
      showToast("ok", "Category deleted");
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Cannot delete category");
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

      <div className="flex flex-col gap-3 rounded-2xl border border-brand-100 bg-white p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-xl font-semibold text-brand-700">All Categories ({categories.length})</h2>
          <p className="text-xs text-foreground/60">
            Uploaded category images are automatically optimized to WebP and hosted on Cloudinary.
          </p>
        </div>
        <button
          onClick={openAdd}
          className="w-full rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 sm:w-auto"
        >
          + Add Category
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-44 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <div
              key={c._id}
              className="flex flex-col justify-between rounded-2xl border border-brand-100 bg-white p-4 shadow-xs"
            >
              <div className="flex items-start gap-4">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-brand-100 bg-brand-50">
                  {c.image?.url ? (
                    <Image src={c.image.url} alt={c.name} fill sizes="80px" className="object-cover" />
                  ) : (
                    <div className="grid h-full w-full place-items-center text-xs text-foreground/40">No Img</div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate font-serif text-xl font-semibold text-brand-700">{c.name}</h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        c.isActive !== false ? "bg-emerald-100 text-emerald-700" : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {c.isActive !== false ? "Active" : "Hidden"}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-foreground/60">{c.description || "No description"}</p>
                  <p className="mt-2 text-xs font-medium text-gold-600">{c.productCount ?? 0} products</p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-end gap-2 border-t border-brand-50 pt-3">
                <button
                  onClick={() => openEdit(c)}
                  className="rounded-lg border border-brand-200 px-3.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-50"
                >
                  Edit / Change Image
                </button>
                <button
                  onClick={() => handleDelete(c)}
                  className="rounded-lg border border-red-200 px-3.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bottom-Sheet Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-4">
          <div className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-2xl sm:p-6">
            <div className="mb-5 flex items-center justify-between border-b border-brand-100 pb-3">
              <h2 className="font-serif text-2xl font-semibold text-brand-700">
                {editingId ? "Edit Category" : "Add Category"}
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
              <ImageUploader
                label="Category Image"
                value={form.images}
                onChange={(images) => setForm((f) => ({ ...f, images }))}
                multiple={false}
                folder="categories"
                preset="category"
                hint="Auto-resized to 800x800 WebP & uploaded to Cloudinary"
              />

              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Category Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Saree, Three Piece, Abaya"
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Short description..."
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                  className="h-4 w-4 accent-brand-700"
                />
                Active (Visible on homepage & store)
              </label>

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
                  {saving ? "Saving..." : editingId ? "Update Category" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
