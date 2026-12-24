import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";
import { DUMMY_BRANDS, DUMMY_CATEGORIES, DUMMY_PRODUCTS_SEED } from "../src/data/dummyCatalog.js";
import { hashPassword } from "../src/lib/crypto.js";
import { computeStockStatus } from "../src/lib/utils.js";

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Universe.Digital Supabase PostgreSQL database...");

  const adminEmail = (process.env.INITIAL_ADMIN_EMAIL || "admin@universe-digital.in").toLowerCase().trim();
  const adminPassword = process.env.INITIAL_ADMIN_PASSWORD || "Admin@Universe2026!";
  const adminName = process.env.INITIAL_ADMIN_NAME || "Rajveer";

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      role: "ADMIN",
      name: adminName,
      passwordHash: hashPassword(adminPassword),
    },
    create: {
      name: adminName,
      email: adminEmail,
      phone: "+91 97697 77115",
      passwordHash: hashPassword(adminPassword),
      role: "ADMIN",
      emailOptIn: true,
      whatsappOptIn: true,
      segment: "admin",
    },
  });
  console.log(`Admin account ready: ${admin.email}`);

  const demoCustomers = [
    {
      name: "Aarav Sharma",
      email: "aarav.sharma@example.com",
      phone: "+919820011223",
      segment: "gaming",
      emailOptIn: true,
      whatsappOptIn: true,
    },
    {
      name: "Priya Nair",
      email: "priya.nair@example.com",
      phone: "+919820044556",
      segment: "business",
      emailOptIn: true,
      whatsappOptIn: true,
    },
    {
      name: "Rohan Deshmukh",
      email: "rohan.deshmukh@example.com",
      phone: "+919820077889",
      segment: "creator",
      emailOptIn: true,
      whatsappOptIn: false,
    },
    {
      name: "Sneha Kulkarni",
      email: "sneha.kulkarni@example.com",
      phone: "+919820099001",
      segment: "student",
      emailOptIn: false,
      whatsappOptIn: true,
    },
  ];

  for (const c of demoCustomers) {
    await prisma.user.upsert({
      where: { email: c.email },
      update: {},
      create: {
        ...c,
        passwordHash: hashPassword("CustomerDemo@2026"),
        role: "CUSTOMER",
      },
    });
  }

  const categoryMap = new Map<string, string>();
  for (const cat of DUMMY_CATEGORIES) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        themeKey: cat.themeKey,
        imageUrl: cat.imageUrl,
        displayOrder: cat.displayOrder,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        themeKey: cat.themeKey,
        imageUrl: cat.imageUrl,
        displayOrder: cat.displayOrder,
      },
    });
    categoryMap.set(cat.slug, saved.id);
  }

  const brandMap = new Map<string, string>();
  for (const b of DUMMY_BRANDS) {
    const saved = await prisma.brand.upsert({
      where: { slug: b.slug },
      update: {
        name: b.name,
        description: b.description,
      },
      create: {
        name: b.name,
        slug: b.slug,
        description: b.description,
      },
    });
    brandMap.set(b.slug, saved.id);
  }

  for (const p of DUMMY_PRODUCTS_SEED) {
    const categoryId = categoryMap.get(p.categorySlug)!;
    const brandId = brandMap.get(p.brandSlug)!;
    const stockStatus = computeStockStatus(p.stockQuantity, 3);

    const existing = await prisma.product.findUnique({ where: { sku: p.sku } });
    if (!existing) {
      const created = await prisma.product.create({
        data: {
          name: p.name,
          slug: p.slug,
          modelNumber: p.modelNumber,
          sku: p.sku,
          brandId,
          categoryId,
          description: p.description,
          specsJson: JSON.stringify(p.specs),
          processor: p.processor,
          ram: p.ram,
          storage: p.storage,
          gpu: p.gpu,
          screenSize: p.screenSize,
          refreshRate: p.refreshRate,
          price: p.price,
          costPrice: p.costPrice,
          discountPrice: p.discountPrice,
          stockQuantity: p.stockQuantity,
          stockStatus,
          condition: p.condition,
          warranty: p.warranty,
          featured: p.featured,
          bestSeller: p.bestSeller,
          images: {
            create: [
              {
                imageUrl: p.imageUrl,
                altText: `${p.name} front view`,
                viewType: "front",
                displayOrder: 0,
              },
            ],
          },
          inventoryMovements: {
            create: {
              movementType: "INITIAL",
              quantityChange: p.stockQuantity,
              previousQty: 0,
              newQty: p.stockQuantity,
              reason: "Initial dummy catalog seed",
              performedById: admin.id,
            },
          },
        },
      });
      console.log(`Seeded product: ${created.name}`);
    }
  }

  await prisma.siteSetting.upsert({
    where: { key: "announcement_bar" },
    update: {},
    create: {
      key: "announcement_bar",
      valueJson: JSON.stringify({
        enabled: true,
        text: "ASUS Premium Store - UNIVERSE · Bhayandar West · Open Daily 10:30 AM – 10:00 PM · In-store, Kerbside & Delivery · +91 97697 77115",
      }),
    },
  });

  console.log("Database seed completed successfully (15 dummy products ready).");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
