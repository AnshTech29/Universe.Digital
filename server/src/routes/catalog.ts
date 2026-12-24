import { Router } from "express";
import type { Prisma } from "@prisma/client";
import { env } from "../config/env.js";
import { DUMMY_BRANDS, DUMMY_CATEGORIES, FALLBACK_PRODUCTS } from "../data/dummyCatalog.js";
import { prisma } from "../lib/prisma.js";

const router = Router();

router.get("/nav", async (_req, res, next) => {
  if (!env.dbStatus.valid) {
    const categories = DUMMY_CATEGORIES.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      themeKey: c.themeKey,
      products: FALLBACK_PRODUCTS.filter((p) => p.category.slug === c.slug)
        .slice(0, 6)
        .map((p) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          stockQuantity: p.stockQuantity,
          brand: { name: p.brand.name },
        })),
    }));
    res.json({ categories });
    return;
  }

  try {
    const categories = await prisma.category.findMany({
      orderBy: { displayOrder: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        themeKey: true,
        products: {
          where: { archived: false },
          take: 6,
          orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
          select: {
            id: true,
            name: true,
            slug: true,
            stockQuantity: true,
            brand: { select: { name: true } },
          },
        },
      },
    });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

router.get("/categories", async (_req, res, next) => {
  if (!env.dbStatus.valid) {
    const brands = DUMMY_BRANDS.map((b) => ({
      ...b,
      _count: {
        products: FALLBACK_PRODUCTS.filter((p) => p.brand.slug === b.slug).length,
      },
    }));
    res.json({ categories: DUMMY_CATEGORIES, brands });
    return;
  }

  try {
    const [categories, brands] = await Promise.all([
      prisma.category.findMany({ orderBy: { displayOrder: "asc" } }),
      prisma.brand.findMany({
        orderBy: { name: "asc" },
        include: { _count: { select: { products: { where: { archived: false } } } } },
      }),
    ]);
    res.json({ categories, brands });
  } catch (err) {
    next(err);
  }
});

router.get("/categories/:slug", async (req, res, next) => {
  if (!env.dbStatus.valid) {
    const category = DUMMY_CATEGORIES.find((c) => c.slug === req.params.slug);
    if (!category) {
      res.status(404).json({ error: "Category not found" });
      return;
    }
    const products = FALLBACK_PRODUCTS.filter((p) => p.category.slug === category.slug);
    res.json({ category, products });
    return;
  }

  try {
    const category = await prisma.category.findUnique({ where: { slug: req.params.slug } });
    if (!category) {
      res.status(404).json({ error: "Category not found" });
      return;
    }

    const products = await prisma.product.findMany({
      where: { archived: false, categoryId: category.id },
      include: {
        brand: true,
        category: true,
        images: { orderBy: { displayOrder: "asc" } },
      },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    });

    res.json({ category, products });
  } catch (err) {
    next(err);
  }
});

router.get("/search", async (req, res, next) => {
  const q = String(req.query.q || "").trim();
  if (q.length < 2) {
    res.json({ results: [] });
    return;
  }

  if (!env.dbStatus.valid) {
    const ql = q.toLowerCase();
    const results = FALLBACK_PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(ql) ||
        p.modelNumber.toLowerCase().includes(ql) ||
        p.sku.toLowerCase().includes(ql) ||
        p.brand.name.toLowerCase().includes(ql) ||
        p.category.name.toLowerCase().includes(ql)
    )
      .slice(0, 6)
      .map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        modelNumber: p.modelNumber,
        stockQuantity: p.stockQuantity,
        stockStatus: p.stockStatus,
        brand: { name: p.brand.name },
        category: { name: p.category.name, slug: p.category.slug },
        images: p.images.slice(0, 1).map((i) => ({ imageUrl: i.imageUrl })),
      }));
    res.json({ results });
    return;
  }

  try {
    const results = await prisma.product.findMany({
      where: {
        archived: false,
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { modelNumber: { contains: q, mode: "insensitive" } },
          { sku: { contains: q, mode: "insensitive" } },
          { brand: { name: { contains: q, mode: "insensitive" } } },
          { category: { name: { contains: q, mode: "insensitive" } } },
        ],
      },
      take: 6,
      select: {
        id: true,
        name: true,
        slug: true,
        modelNumber: true,
        stockQuantity: true,
        stockStatus: true,
        brand: { select: { name: true } },
        category: { select: { name: true, slug: true } },
        images: { take: 1, orderBy: { displayOrder: "asc" }, select: { imageUrl: true } },
      },
    });

    res.json({ results });
  } catch (err) {
    next(err);
  }
});

router.get("/products", async (req, res, next) => {
  const category = req.query.category ? String(req.query.category) : undefined;
  const brand = req.query.brand ? String(req.query.brand) : undefined;
  const q = req.query.q ? String(req.query.q).trim() : undefined;
  const minPrice = req.query.minPrice ? Number(req.query.minPrice) : undefined;
  const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : undefined;
  const ram = req.query.ram ? String(req.query.ram) : undefined;
  const storage = req.query.storage ? String(req.query.storage) : undefined;
  const processor = req.query.processor ? String(req.query.processor) : undefined;
  const gpu = req.query.gpu ? String(req.query.gpu) : undefined;
  const screenSize = req.query.screenSize ? String(req.query.screenSize) : undefined;
  const availability = req.query.availability ? String(req.query.availability) : undefined;
  const featured = req.query.featured ? String(req.query.featured) : undefined;
  const bestSeller = req.query.bestSeller ? String(req.query.bestSeller) : undefined;
  const sort = String(req.query.sort || "featured");
  const page = Math.max(1, Number(req.query.page || 1));
  const limit = Math.min(50, Math.max(1, Number(req.query.limit || 24)));

  if (!env.dbStatus.valid) {
    let list = [...FALLBACK_PRODUCTS];
    if (category) list = list.filter((p) => p.category.slug === category);
    if (brand) list = list.filter((p) => p.brand.slug === brand);
    if (featured === "true") list = list.filter((p) => p.featured);
    if (bestSeller === "true") list = list.filter((p) => p.bestSeller);
    if (availability === "in_stock") list = list.filter((p) => p.stockQuantity > 0);
    else if (availability === "out_of_stock") list = list.filter((p) => p.stockQuantity <= 0);
    if (ram) list = list.filter((p) => (p.ram || "").toLowerCase().includes(ram.toLowerCase()));
    if (storage) list = list.filter((p) => (p.storage || "").toLowerCase().includes(storage.toLowerCase()));
    if (processor) list = list.filter((p) => (p.processor || "").toLowerCase().includes(processor.toLowerCase()));
    if (gpu) list = list.filter((p) => (p.gpu || "").toLowerCase().includes(gpu.toLowerCase()));
    if (screenSize) list = list.filter((p) => (p.screenSize || "").toLowerCase().includes(screenSize.toLowerCase()));
    if (minPrice !== undefined && !Number.isNaN(minPrice)) list = list.filter((p) => p.price >= minPrice);
    if (maxPrice !== undefined && !Number.isNaN(maxPrice)) list = list.filter((p) => p.price <= maxPrice);
    if (q) {
      const ql = q.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(ql) ||
          p.modelNumber.toLowerCase().includes(ql) ||
          p.sku.toLowerCase().includes(ql) ||
          p.description.toLowerCase().includes(ql) ||
          (p.processor || "").toLowerCase().includes(ql) ||
          (p.gpu || "").toLowerCase().includes(ql) ||
          p.brand.name.toLowerCase().includes(ql) ||
          p.category.name.toLowerCase().includes(ql)
      );
    }

    if (sort === "price_asc") list.sort((a, b) => a.price - b.price);
    else if (sort === "price_desc") list.sort((a, b) => b.price - a.price);
    else if (sort === "bestseller") list.sort((a, b) => Number(b.bestSeller) - Number(a.bestSeller));
    else list.sort((a, b) => Number(b.featured) - Number(a.featured));

    const total = list.length;
    const paged = list.slice((page - 1) * limit, page * limit);
    res.json({ products: paged, total, page, totalPages: Math.ceil(total / limit) });
    return;
  }

  try {
    const where: Prisma.ProductWhereInput = { archived: false };

    if (category) where.category = { slug: category };
    if (brand) where.brand = { slug: brand };
    if (featured === "true") where.featured = true;
    if (bestSeller === "true") where.bestSeller = true;
    if (availability === "in_stock") where.stockQuantity = { gt: 0 };
    else if (availability === "out_of_stock") where.stockQuantity = { lte: 0 };
    if (ram) where.ram = { contains: ram, mode: "insensitive" };
    if (storage) where.storage = { contains: storage, mode: "insensitive" };
    if (processor) where.processor = { contains: processor, mode: "insensitive" };
    if (gpu) where.gpu = { contains: gpu, mode: "insensitive" };
    if (screenSize) where.screenSize = { contains: screenSize, mode: "insensitive" };

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined && !Number.isNaN(minPrice)) where.price.gte = minPrice;
      if (maxPrice !== undefined && !Number.isNaN(maxPrice)) where.price.lte = maxPrice;
    }

    if (q) {
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { modelNumber: { contains: q, mode: "insensitive" } },
        { sku: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { processor: { contains: q, mode: "insensitive" } },
        { gpu: { contains: q, mode: "insensitive" } },
        { brand: { name: { contains: q, mode: "insensitive" } } },
        { category: { name: { contains: q, mode: "insensitive" } } },
      ];
    }

    let orderBy: Prisma.ProductOrderByWithRelationInput[] = [{ featured: "desc" }, { createdAt: "desc" }];
    if (sort === "price_asc") orderBy = [{ price: "asc" }];
    else if (sort === "price_desc") orderBy = [{ price: "desc" }];
    else if (sort === "newest") orderBy = [{ createdAt: "desc" }];
    else if (sort === "bestseller") orderBy = [{ bestSeller: "desc" }, { createdAt: "desc" }];

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          brand: true,
          category: true,
          images: { orderBy: { displayOrder: "asc" } },
        },
      }),
      prisma.product.count({ where }),
    ]);

    res.json({
      products,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    next(err);
  }
});

router.get("/products/:slug", async (req, res, next) => {
  if (!env.dbStatus.valid) {
    const product = FALLBACK_PRODUCTS.find((p) => p.slug === req.params.slug);
    if (!product) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    const related = FALLBACK_PRODUCTS.filter(
      (p) => p.categoryId === product.categoryId && p.id !== product.id
    ).slice(0, 4);
    res.json({ product, related });
    return;
  }

  try {
    const product = await prisma.product.findUnique({
      where: { slug: req.params.slug },
      include: {
        brand: true,
        category: true,
        images: { orderBy: { displayOrder: "asc" } },
      },
    });

    if (!product || product.archived) {
      res.status(404).json({ error: "Product not found" });
      return;
    }

    const related = await prisma.product.findMany({
      where: {
        archived: false,
        categoryId: product.categoryId,
        id: { not: product.id },
      },
      take: 4,
      include: {
        brand: true,
        category: true,
        images: { orderBy: { displayOrder: "asc" } },
      },
    });

    res.json({ product, related });
  } catch (err) {
    next(err);
  }
});

export default router;
