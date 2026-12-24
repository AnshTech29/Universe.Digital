import { Router } from "express";
import { DEFAULT_PROMO_BANNERS, type PromoBannerItem } from "../config/banners.js";
import { env } from "../config/env.js";
import { SITE_CONFIG } from "../config/site.js";
import { DUMMY_BRANDS, DUMMY_CATEGORIES, FALLBACK_PRODUCTS, fallbackBanners } from "../data/dummyCatalog.js";
import { prisma } from "../lib/prisma.js";

const router = Router();

function buildFallbackHome() {
  return {
    dbReady: false,
    usingDummyCatalog: true,
    supabaseUrl: env.supabaseUrl,
    dbError: env.dbStatus.reason,
    categories: DUMMY_CATEGORIES,
    brands: DUMMY_BRANDS,
    featuredProducts: FALLBACK_PRODUCTS.filter((p) => p.featured).slice(0, 4),
    gamingProducts: FALLBACK_PRODUCTS.filter((p) => p.category.slug === "gaming").slice(0, 3),
    workingProducts: FALLBACK_PRODUCTS.filter((p) =>
      ["business", "student", "creator"].includes(p.category.slug)
    ).slice(0, 3),
    bestSellers: FALLBACK_PRODUCTS.filter((p) => p.bestSeller).slice(0, 4),
    promoBanners: fallbackBanners,
    announcementBar: {
      enabled: true,
      text: `${SITE_CONFIG.legalStoreName} · Bhayandar West · ${SITE_CONFIG.hours.summary}`,
    },
    siteConfig: SITE_CONFIG,
  };
}

router.get("/home", async (_req, res, next) => {
  if (!env.dbStatus.valid) {
    res.json(buildFallbackHome());
    return;
  }

  try {
    const [categories, brands, featuredProducts, gamingProducts, workingProducts, bestSellers, bannerSetting, announcementSetting] =
      await Promise.all([
        prisma.category.findMany({ orderBy: { displayOrder: "asc" } }),
        prisma.brand.findMany({ orderBy: { name: "asc" } }),
        prisma.product.findMany({
          where: { archived: false, featured: true },
          take: 4,
          include: { brand: true, category: true, images: { orderBy: { displayOrder: "asc" } } },
          orderBy: { createdAt: "desc" },
        }),
        prisma.product.findMany({
          where: { archived: false, category: { slug: "gaming" } },
          take: 3,
          include: { brand: true, category: true, images: { orderBy: { displayOrder: "asc" } } },
        }),
        prisma.product.findMany({
          where: { archived: false, category: { slug: { in: ["business", "student", "creator"] } } },
          take: 3,
          include: { brand: true, category: true, images: { orderBy: { displayOrder: "asc" } } },
        }),
        prisma.product.findMany({
          where: { archived: false, bestSeller: true },
          take: 4,
          include: { brand: true, category: true, images: { orderBy: { displayOrder: "asc" } } },
        }),
        prisma.siteSetting.findUnique({ where: { key: "promo_banners" } }),
        prisma.siteSetting.findUnique({ where: { key: "announcement_bar" } }),
      ]);

    let promoBanners: PromoBannerItem[] = DEFAULT_PROMO_BANNERS;
    if (bannerSetting) {
      try {
        const parsed = JSON.parse(bannerSetting.valueJson) as PromoBannerItem[];
        if (Array.isArray(parsed) && parsed.length > 0) promoBanners = parsed;
      } catch {
        promoBanners = DEFAULT_PROMO_BANNERS;
      }
    }

    let announcementBar = {
      enabled: true,
      text: `${SITE_CONFIG.legalStoreName} · Bhayandar West · ${SITE_CONFIG.hours.summary}`,
    };
    if (announcementSetting) {
      try {
        announcementBar = JSON.parse(announcementSetting.valueJson);
      } catch {
        // keep default
      }
    }

    res.json({
      dbReady: true,
      supabaseUrl: env.supabaseUrl,
      categories,
      brands,
      featuredProducts,
      gamingProducts,
      workingProducts,
      bestSellers,
      promoBanners,
      announcementBar,
      siteConfig: SITE_CONFIG,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
