"use client";

import React, { useEffect, useState } from "react";
import { Archive, Plus, Upload, X } from "lucide-react";
import { formatINR } from "@/lib/utils";
import { useStore } from "@/context/StoreContext";

interface ProductRow {
  id: string;
  name: string;
  slug: string;
  modelNumber: string;
  sku: string;
  price: number;
  discountPrice: number | null;
  stockQuantity: number;
  stockStatus: string;
  featured: boolean;
  brand: { id: string; name: string };
  category: { id: string; name: string };
  images: Array<{ imageUrl: string }>;
}

export default function AdminProductsPage() {
  const { notify } = useStore();
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);
  const [brands, setBrands] = useState<Array<{ id: string; name: string }>>([]);
  const [showModal, setShowModal] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [modelNumber, setModelNumber] = useState("");
  const [sku, setSku] = useState("");
  const [brandId, setBrandId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [processor, setProcessor] = useState("");
  const [ram, setRam] = useState("");
  const [storage, setStorage] = useState("");
  const [gpu, setGpu] = useState("");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [stockQuantity, setStockQuantity] = useState("5");
  const [warranty, setWarranty] = useState("1 Year Official Brand Warranty");
  const [featured, setFeatured] = useState(false);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    const [pRes, cRes] = await Promise.all([
      fetch("/api/admin/products", { cache: "no-store" }),
      fetch("/api/categories", { cache: "no-store" }),
    ]);
    if (pRes.ok) {
      const pData = await pRes.json();
      setProducts(pData.products ?? []);
    }
    if (cRes.ok) {
      const cData = await cRes.json();
      setCategories(cData.categories ?? []);
      setBrands(cData.brands ?? []);
      if (cData.categories?.[0]) setCategoryId((v) => v || cData.categories[0].id);
      if (cData.brands?.[0]) setBrandId((v) => v || cData.brands[0].id);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    for (const f of Array.from(files)) {
      const fd = new FormData();
      fd.append("file", f);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) setImageUrls((prev) => [...prev, data.url]);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        modelNumber,
        sku,
        brandId,
        categoryId,
        description,
        processor,
        ram,
        storage,
        gpu,
        price: Number(price),
        discountPrice: discountPrice ? Number(discountPrice) : null,
        stockQuantity: Number(stockQuantity),
        warranty,
        featured,
        imageUrls,
      }),
    });
    const data = await res.json();
    setSaving(false);

    if (!res.ok) {
      notify(data.error || "Failed to create product", "error");
      return;
    }

    notify("Product added to catalog!");
    setShowModal(false);
    setName("");
    setModelNumber("");
    setSku("");
    setDescription("");
    setPrice("");
    setDiscountPrice("");
    setImageUrls([]);
    loadData();
  };

  const handleQuickStockZero = async (id: string, qty: number) => {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stockQuantity: qty, adjustmentReason: "Quick stock update from Products" }),
    });
    if (res.ok) {
      notify("Stock updated");
      loadData();
    }
  };

  const handleArchive = async (id: string) => {
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Product archived");
      loadData();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Products</h1>
          <p className="text-xs text-zinc-400">Manage catalog items, pricing, images, and availability</p>
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#FF6A00] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#e55f00]"
        >
          <Plus className="h-4 w-4" /> Add New Product
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-950">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-zinc-800 bg-zinc-900/60 text-zinc-400 uppercase">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-zinc-900/40">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={p.images[0]?.imageUrl || "/images/vivobook-light.jpg"}
                      alt={p.name}
                      className="h-10 w-12 rounded-lg object-cover"
                    />
                    <div>
                      <div className="font-semibold text-white">{p.name}</div>
                      <div className="text-zinc-500">{p.brand.name} · {p.modelNumber}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 font-mono">{p.sku}</td>
                <td className="px-4 py-3">{p.category.name}</td>
                <td className="px-4 py-3 font-semibold">{formatINR(p.discountPrice ?? p.price)}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      p.stockQuantity <= 0
                        ? "bg-red-500/20 text-red-400"
                        : p.stockStatus === "LOW_STOCK"
                        ? "bg-amber-500/20 text-amber-400"
                        : "bg-emerald-500/20 text-emerald-400"
                    }`}
                  >
                    {p.stockQuantity} ({p.stockStatus})
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => handleQuickStockZero(p.id, p.stockQuantity > 0 ? 0 : 5)}
                    className="rounded-lg border border-zinc-700 px-2.5 py-1 hover:border-[#FF6A00]"
                  >
                    {p.stockQuantity > 0 ? "Set 0" : "Restock 5"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleArchive(p.id)}
                    className="rounded-lg border border-zinc-800 p-1.5 text-zinc-400 hover:text-red-400"
                    title="Archive product"
                  >
                    <Archive className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Product Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-zinc-800 bg-zinc-950 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Add Product</h2>
              <button type="button" onClick={() => setShowModal(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3 text-sm">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Product Title (e.g. ASUS ROG Zephyrus G16)"
                  className="sm:col-span-2 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 outline-none"
                />
                <input
                  required
                  value={modelNumber}
                  onChange={(e) => setModelNumber(e.target.value)}
                  placeholder="Model Number"
                  className="rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 outline-none"
                />
                <input
                  required
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="SKU (e.g. ROG-001)"
                  className="rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 outline-none"
                />
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 outline-none"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <select
                  value={brandId}
                  onChange={(e) => setBrandId(e.target.value)}
                  className="rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 outline-none"
                >
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
                <input
                  required
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="MRP / Price (INR)"
                  className="rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 outline-none"
                />
                <input
                  type="number"
                  value={discountPrice}
                  onChange={(e) => setDiscountPrice(e.target.value)}
                  placeholder="Selling / Offer Price (Optional)"
                  className="rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 outline-none"
                />
                <input
                  required
                  type="number"
                  min={0}
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                  placeholder="Stock Quantity"
                  className="rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 outline-none"
                />
                <input
                  value={processor}
                  onChange={(e) => setProcessor(e.target.value)}
                  placeholder="Processor (e.g. Core i9)"
                  className="rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 outline-none"
                />
                <input
                  value={ram}
                  onChange={(e) => setRam(e.target.value)}
                  placeholder="RAM (e.g. 16GB DDR5)"
                  className="rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 outline-none"
                />
                <input
                  value={storage}
                  onChange={(e) => setStorage(e.target.value)}
                  placeholder="Storage (e.g. 1TB NVMe SSD)"
                  className="rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 outline-none"
                />
                <input
                  value={gpu}
                  onChange={(e) => setGpu(e.target.value)}
                  placeholder="GPU (e.g. RTX 4070 8GB)"
                  className="rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 outline-none"
                />
                <input
                  value={warranty}
                  onChange={(e) => setWarranty(e.target.value)}
                  placeholder="Warranty"
                  className="rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 outline-none"
                />
              </div>

              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Product description..."
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 outline-none"
              />

              <label className="flex items-center gap-2 text-xs text-zinc-300">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="accent-[#FF6A00]"
                />
                Feature on Homepage
              </label>

              <div>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-700 p-4 text-xs text-zinc-400 hover:border-[#FF6A00]">
                  <Upload className="h-4 w-4 text-[#FF6A00]" />
                  <span>Upload Product Images</span>
                  <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
                {imageUrls.length > 0 && (
                  <div className="mt-2 flex gap-2">
                    {imageUrls.map((u) => (
                      <img key={u} src={u} alt="Preview" className="h-14 w-16 rounded-lg object-cover" />
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-[#FF6A00] py-3 text-sm font-semibold text-white hover:bg-[#e55f00]"
              >
                {saving ? "Saving..." : "Save Product"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
