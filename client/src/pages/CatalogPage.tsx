import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Filter, Search, SlidersHorizontal, X } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ProductCard, type ProductCardData } from "@/components/products/ProductCard";
import { apiFetch } from "@/lib/api";

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

interface BrandOption {
  id: string;
  name: string;
  slug: string;
}

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [brands, setBrands] = useState<BrandOption[]>([]);
  const [mobileFilters, setMobileFilters] = useState(false);

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [brand, setBrand] = useState(searchParams.get("brand") || "");
  const [ram, setRam] = useState(searchParams.get("ram") || "");
  const [storage, setStorage] = useState(searchParams.get("storage") || "");
  const [gpu, setGpu] = useState(searchParams.get("gpu") || "");
  const [availability, setAvailability] = useState(searchParams.get("availability") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "featured");

  useEffect(() => {
    setQ(searchParams.get("q") || "");
    setCategory(searchParams.get("category") || "");
    setBrand(searchParams.get("brand") || "");
    setSort(searchParams.get("sort") || "featured");
  }, [searchParams]);

  useEffect(() => {
    apiFetch("/api/categories")
      .then((r) => r.json())
      .then((d) => {
        setCategories(d.categories ?? []);
        setBrands(d.brands ?? []);
      })
      .catch(() => {});
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (brand) params.set("brand", brand);
    if (ram) params.set("ram", ram);
    if (storage) params.set("storage", storage);
    if (gpu) params.set("gpu", gpu);
    if (availability) params.set("availability", availability);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (sort) params.set("sort", sort);

    try {
      const res = await apiFetch(`/api/products?${params.toString()}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products ?? []);
        setTotal(data.total ?? 0);
      }
    } finally {
      setLoading(false);
    }
  }, [q, category, brand, ram, storage, gpu, availability, maxPrice, sort]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const clearAll = () => {
    setQ("");
    setCategory("");
    setBrand("");
    setRam("");
    setStorage("");
    setGpu("");
    setAvailability("");
    setMaxPrice("");
    setSort("featured");
    setSearchParams({});
  };

  const FilterPanel = (
    <div className="space-y-5 text-sm">
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-white flex items-center gap-2">
          <Filter className="h-4 w-4 text-[#FF9933]" /> Filters
        </h2>
        <button type="button" onClick={clearAll} className="text-xs text-[#FFC15E] hover:underline">
          Reset all
        </button>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-zinc-400">Category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded-xl border border-[#292929] bg-[#141414] px-3 py-2 text-white outline-none"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-zinc-400">Brand</label>
        <select
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className="w-full rounded-xl border border-[#292929] bg-[#141414] px-3 py-2 text-white outline-none"
        >
          <option value="">All Brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.slug}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-zinc-400">Max Budget (INR)</label>
        <select
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          className="w-full rounded-xl border border-[#292929] bg-[#141414] px-3 py-2 text-white outline-none"
        >
          <option value="">Any Budget</option>
          <option value="60000">Under ₹60,000</option>
          <option value="100000">Under ₹1,00,000</option>
          <option value="150000">Under ₹1,50,000</option>
          <option value="220000">Under ₹2,20,000</option>
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-zinc-400">RAM</label>
        <select
          value={ram}
          onChange={(e) => setRam(e.target.value)}
          className="w-full rounded-xl border border-[#292929] bg-[#141414] px-3 py-2 text-white outline-none"
        >
          <option value="">Any RAM</option>
          <option value="16GB">16GB</option>
          <option value="32GB">32GB</option>
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-zinc-400">Storage</label>
        <select
          value={storage}
          onChange={(e) => setStorage(e.target.value)}
          className="w-full rounded-xl border border-[#292929] bg-[#141414] px-3 py-2 text-white outline-none"
        >
          <option value="">Any Storage</option>
          <option value="512GB">512GB SSD</option>
          <option value="1TB">1TB SSD</option>
          <option value="2TB">2TB SSD</option>
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-zinc-400">Graphics (GPU)</label>
        <select
          value={gpu}
          onChange={(e) => setGpu(e.target.value)}
          className="w-full rounded-xl border border-[#292929] bg-[#141414] px-3 py-2 text-white outline-none"
        >
          <option value="">Any GPU</option>
          <option value="RTX 4060">RTX 4060</option>
          <option value="RTX 4070">RTX 4070</option>
          <option value="Intel">Integrated / Arc</option>
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-zinc-400">Availability</label>
        <select
          value={availability}
          onChange={(e) => setAvailability(e.target.value)}
          className="w-full rounded-xl border border-[#292929] bg-[#141414] px-3 py-2 text-white outline-none"
        >
          <option value="">All Stock</option>
          <option value="in_stock">In Stock Only</option>
          <option value="out_of_stock">Out of Stock</option>
        </select>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#090909] text-white">
      <Navbar themeKey="default" />

      <main className="mx-auto max-w-7xl px-4 py-10">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Product Catalog</h1>
            <p className="mt-1 text-sm text-zinc-400">
              Showing {total} genuine product{total === 1 ? "" : "s"} synced with live store inventory.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search model, CPU, GPU..."
                className="w-full rounded-xl border border-[#292929] bg-[#141414] py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-[#FF9933]"
              />
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-xl border border-[#292929] bg-[#141414] px-3 py-2 text-sm text-white outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="newest">Newest Arrivals</option>
              <option value="bestseller">Best Sellers</option>
            </select>

            <button
              type="button"
              onClick={() => setMobileFilters(true)}
              className="lg:hidden inline-flex items-center gap-2 rounded-xl border border-[#292929] bg-[#141414] px-3.5 py-2 text-sm font-medium"
            >
              <SlidersHorizontal className="h-4 w-4 text-[#FF9933]" /> Filters
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-28 rounded-2xl border border-[#292929] bg-[#111111] p-5">
              {FilterPanel}
            </div>
          </aside>

          <div className="lg:col-span-9">
            {loading ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-80 animate-pulse rounded-2xl bg-[#141414]" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="rounded-2xl border border-[#292929] bg-[#141414] p-12 text-center">
                <p className="text-lg font-semibold">No products match your current filters.</p>
                <p className="mt-1 text-sm text-zinc-400">Try clearing a filter or searching a different model.</p>
                <button
                  type="button"
                  onClick={clearAll}
                  className="mt-4 rounded-xl bg-[#FF9933] px-5 py-2 text-sm font-semibold text-white"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} themeKey="default" />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {mobileFilters && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm lg:hidden">
          <div className="h-full w-80 max-w-full overflow-y-auto bg-[#111111] p-6 border-l border-[#292929]">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-bold">Filter Catalog</span>
              <button type="button" onClick={() => setMobileFilters(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
