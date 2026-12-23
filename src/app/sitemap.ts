import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const staticRoutes = [
    "",
    "/catalog",
    "/brands",
    "/category/gaming",
    "/category/business",
    "/category/creator",
    "/category/student",
    "/category/desktops",
    "/category/accessories",
    "/services",
    "/sell-your-device",
    "/request-quote",
    "/track-order",
    "/about",
    "/contact",
  ];

  return staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/catalog" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.8,
  }));
}
