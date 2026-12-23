import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/auth/crypto";
import { computeStockStatus } from "../src/lib/utils";

try {
  process.loadEnvFile();
} catch {
  // .env may not exist in CI/production where env vars are injected directly
}

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Universe.Digital database...");

  // 1. Seed Initial Admin from environment variables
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

  // 2. Seed Demo Opted-in Customers for Development & Broadcast Testing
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

  // 3. Seed Categories
  const categoriesData = [
    {
      name: "Gaming Laptops",
      slug: "gaming",
      description: "High-FPS ROG Strix & TUF Gaming machines engineered for esports and ray-traced AAA titles.",
      themeKey: "gaming",
      imageUrl: "/images/rog-strix-rgb.jpg",
      displayOrder: 1,
    },
    {
      name: "Business & Professional",
      slug: "business",
      description: "Featherweight ASUS Zenbook OLED & ExpertBook laptops built for executives and enterprise teams.",
      themeKey: "business",
      imageUrl: "/images/zenbook-pro-blue.jpg",
      displayOrder: 2,
    },
    {
      name: "Creator & Editing",
      slug: "creator",
      description: "Pantone-validated ProArt StudioBook & OLED creator laptops for 4K video, 3D, and design.",
      themeKey: "creator",
      imageUrl: "/images/zenbook-pro-blue.jpg",
      displayOrder: 3,
    },
    {
      name: "Student Laptops",
      slug: "student",
      description: "Reliable, lightweight ASUS Vivobook laptops with all-day battery for college and everyday work.",
      themeKey: "student",
      imageUrl: "/images/vivobook-light.jpg",
      displayOrder: 4,
    },
    {
      name: "Desktops & Workstations",
      slug: "desktops",
      description: "Custom-configured gaming rigs, tower workstations, and RTX desktop builds.",
      themeKey: "desktops",
      imageUrl: "/images/hero-rig.jpg",
      displayOrder: 5,
    },
    {
      name: "Accessories & Components",
      slug: "accessories",
      description: "RTX graphics cards, mechanical keyboards, gaming mice, SSDs, and official ASUS gear.",
      themeKey: "accessories",
      imageUrl: "/images/rtx-components.jpg",
      displayOrder: 6,
    },
  ];

  const categoryMap = new Map<string, string>();
  for (const cat of categoriesData) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categoryMap.set(cat.slug, saved.id);
  }

  // 4. Seed Brands
  const brandsData = [
    { name: "ASUS ROG", slug: "asus-rog", description: "Republic of Gamers flagship hardware" },
    { name: "ASUS", slug: "asus", description: "Zenbook, Vivobook, TUF & ProArt official line" },
    { name: "NVIDIA", slug: "nvidia", description: "GeForce RTX graphics & AI acceleration" },
    { name: "AMD", slug: "amd", description: "Ryzen processors & Radeon graphics" },
    { name: "Intel", slug: "intel", description: "Core Ultra & Core i9/i7 processors" },
    { name: "Corsair", slug: "corsair", description: "Memory, cooling & gaming peripherals" },
  ];

  const brandMap = new Map<string, string>();
  for (const b of brandsData) {
    const saved = await prisma.brand.upsert({
      where: { slug: b.slug },
      update: b,
      create: b,
    });
    brandMap.set(b.slug, saved.id);
  }

  // 5. Seed Real Products
  const productsData = [
    {
      name: "ASUS ROG Strix G16 (2025) RTX 4070",
      slug: "asus-rog-strix-g16-rtx-4070",
      modelNumber: "G614JIR-N4054WS",
      sku: "ROG-G16-4070",
      brandSlug: "asus-rog",
      categorySlug: "gaming",
      description:
        "Dominate esports and AAA gaming with the 16-inch QHD+ 240Hz Nebula Display, Intel Core i9-14900HX, and NVIDIA GeForce RTX 4070 8GB with Tri-Fan ROG Intelligent Cooling.",
      processor: "Intel Core i9-14900HX",
      ram: "16GB DDR5",
      storage: "1TB PCIe 4.0 NVMe SSD",
      gpu: "NVIDIA GeForce RTX 4070 8GB",
      screenSize: "16-inch QHD+ 240Hz",
      refreshRate: "240Hz",
      price: 164990,
      costPrice: 148000,
      discountPrice: 154990,
      stockQuantity: 6,
      condition: "Brand New",
      warranty: "1 Year Official ASUS India Warranty + ADP",
      featured: true,
      bestSeller: true,
      imageUrl: "/images/rog-strix-rgb.jpg",
      specs: {
        Processor: "Intel Core i9-14900HX (24 Cores, up to 5.8GHz)",
        Graphics: "NVIDIA GeForce RTX 4070 8GB GDDR6 (140W TGP)",
        Display: "16-inch QHD+ (2560 x 1600) 240Hz, 100% DCI-P3, G-Sync",
        Memory: "16GB DDR5-5600MHz (Expandable to 32GB)",
        Storage: "1TB PCIe 4.0 NVMe M.2 SSD",
        Cooling: "ROG Intelligent Cooling with Conductonaut Extreme Liquid Metal",
        Weight: "2.50 kg",
      },
    },
    {
      name: "ASUS TUF Gaming A15 Ryzen 7 RTX 4060",
      slug: "asus-tuf-gaming-a15-rtx-4060",
      modelNumber: "FA507NV-LP023WS",
      sku: "TUF-A15-4060",
      brandSlug: "asus",
      categorySlug: "gaming",
      description:
        "MIL-STD-810H military-grade durability paired with AMD Ryzen 7 7735HS and GeForce RTX 4060 8GB for high-FPS gaming and engineering workloads.",
      processor: "AMD Ryzen 7 7735HS",
      ram: "16GB DDR5",
      storage: "512GB NVMe SSD",
      gpu: "NVIDIA GeForce RTX 4060 8GB",
      screenSize: "15.6-inch FHD 144Hz",
      refreshRate: "144Hz",
      price: 109990,
      costPrice: 96000,
      discountPrice: 98990,
      stockQuantity: 9,
      condition: "Brand New",
      warranty: "1 Year Official ASUS India Warranty",
      featured: true,
      bestSeller: true,
      imageUrl: "/images/tuf-gaming.jpg",
      specs: {
        Processor: "AMD Ryzen 7 7735HS (8 Cores / 16 Threads)",
        Graphics: "NVIDIA GeForce RTX 4060 8GB GDDR6 (140W)",
        Display: "15.6-inch FHD 144Hz 100% sRGB Anti-Glare",
        Memory: "16GB DDR5-4800MHz",
        Storage: "512GB PCIe 4.0 NVMe SSD",
        Battery: "90WHrs, 4-cell Li-ion",
      },
    },
    {
      name: "ASUS Zenbook 14 OLED Core Ultra 7",
      slug: "asus-zenbook-14-oled-ultra-7",
      modelNumber: "UX3405MA-PZ752WS",
      sku: "ZEN-14-U7",
      brandSlug: "asus",
      categorySlug: "business",
      description:
        "Ultra-slim 1.2kg all-metal executive laptop featuring a 3K 120Hz Lumina OLED display, Intel Core Ultra 7 AI processor, and up to 15 hours of battery life.",
      processor: "Intel Core Ultra 7 155H",
      ram: "16GB LPDDR5X",
      storage: "1TB NVMe SSD",
      gpu: "Intel Arc Graphics",
      screenSize: "14-inch 3K OLED 120Hz",
      refreshRate: "120Hz",
      price: 124990,
      costPrice: 110000,
      discountPrice: 114990,
      stockQuantity: 5,
      condition: "Brand New",
      warranty: "1 Year Official ASUS India Warranty",
      featured: true,
      bestSeller: true,
      imageUrl: "/images/zenbook-pro-blue.jpg",
      specs: {
        Processor: "Intel Core Ultra 7 155H with Intel AI Boost NPU",
        Display: "14-inch 3K (2880 x 1800) ASUS Lumina OLED 120Hz",
        Memory: "16GB LPDDR5X Onboard",
        Storage: "1TB M.2 NVMe PCIe 4.0 SSD",
        Battery: "75WHrs with USB-C Easy Charge",
        Weight: "1.20 kg",
      },
    },
    {
      name: "ASUS ProArt P16 Studio Creator OLED",
      slug: "asus-proart-p16-creator-oled",
      modelNumber: "H7606WV-ME091WS",
      sku: "PROART-P16-4060",
      brandSlug: "asus",
      categorySlug: "creator",
      description:
        "Engineered for 4K/8K video editing, DaVinci Resolve, and Blender 3D rendering with 4K Pantone-validated OLED touchscreen, ASUS DialPad, and Ryzen AI 9 HX 370.",
      processor: "AMD Ryzen AI 9 HX 370",
      ram: "32GB LPDDR5X",
      storage: "1TB NVMe SSD",
      gpu: "NVIDIA GeForce RTX 4060 8GB",
      screenSize: "16-inch 4K OLED",
      refreshRate: "60Hz",
      price: 209990,
      costPrice: 188000,
      discountPrice: 196990,
      stockQuantity: 3,
      condition: "Brand New",
      warranty: "2 Years Official ASUS ProArt Warranty",
      featured: true,
      bestSeller: false,
      imageUrl: "/images/zenbook-pro-blue.jpg",
      specs: {
        Processor: "AMD Ryzen AI 9 HX 370 (50 TOPS NPU)",
        Graphics: "NVIDIA GeForce RTX 4060 8GB Studio Driver Ready",
        Display: "16-inch 4K (3840 x 2400) OLED Touch, Delta E < 1",
        Memory: "32GB LPDDR5X",
        Storage: "1TB PCIe 4.0 SSD + Extra M.2 Slot",
        Special: "Integrated ASUS DialPad & SD Express 7.0 Card Reader",
      },
    },
    {
      name: "ASUS Vivobook 15 Core i5 13th Gen",
      slug: "asus-vivobook-15-core-i5-13th",
      modelNumber: "X1504VA-NJ542WS",
      sku: "VIVO-15-I5",
      brandSlug: "asus",
      categorySlug: "student",
      description:
        "Smart everyday performance for students, coding, and office productivity with a 180-degree lay-flat hinge, antimicrobial guard, and fast charging.",
      processor: "Intel Core i5-1335U",
      ram: "16GB DDR4",
      storage: "512GB NVMe SSD",
      gpu: "Intel Iris Xe Graphics",
      screenSize: "15.6-inch FHD",
      refreshRate: "60Hz",
      price: 54990,
      costPrice: 48000,
      discountPrice: 49990,
      stockQuantity: 12,
      condition: "Brand New",
      warranty: "1 Year Official ASUS India Warranty",
      featured: true,
      bestSeller: true,
      imageUrl: "/images/vivobook-light.jpg",
      specs: {
        Processor: "Intel Core i5-1335U (10 Cores, up to 4.6GHz)",
        Display: "15.6-inch FHD Anti-Glare TÜV Rheinland Certified",
        Memory: "16GB DDR4",
        Storage: "512GB M.2 NVMe PCIe 3.0 SSD",
        Weight: "1.70 kg",
      },
    },
    {
      name: "Universe Custom RTX 4070 Super Workstation",
      slug: "universe-custom-rtx-4070-super-workstation",
      modelNumber: "UD-WS-4070S",
      sku: "UD-RIG-4070S",
      brandSlug: "nvidia",
      categorySlug: "desktops",
      description:
        "Precision-assembled in Bhayandar West with Ryzen 7 7800X3D, RTX 4070 Super 12GB, 32GB DDR5, 360mm AIO liquid cooling, and 24-month assembly warranty.",
      processor: "AMD Ryzen 7 7800X3D",
      ram: "32GB DDR5",
      storage: "2TB Gen4 NVMe SSD",
      gpu: "NVIDIA GeForce RTX 4070 Super 12GB",
      screenSize: "Tower Desktop",
      refreshRate: "N/A",
      price: 158000,
      costPrice: 141000,
      discountPrice: 149990,
      stockQuantity: 4,
      condition: "Custom Built New",
      warranty: "3 Years Component Warranty + 24M Store Support",
      featured: true,
      bestSeller: false,
      imageUrl: "/images/hero-rig.jpg",
      specs: {
        Processor: "AMD Ryzen 7 7800X3D (3D V-Cache)",
        Graphics: "ASUS Dual GeForce RTX 4070 Super 12GB",
        Motherboard: "ASUS TUF Gaming B650-Plus WiFi",
        Memory: "32GB (2x16GB) DDR5-6000MHz",
        Storage: "2TB PCIe 4.0 NVMe SSD",
        PowerSupply: "750W 80+ Gold Modular PSU",
      },
    },
    {
      name: "ASUS Dual GeForce RTX 4070 OC 12GB",
      slug: "asus-dual-geforce-rtx-4070-oc-12gb",
      modelNumber: "DUAL-RTX4070-O12G",
      sku: "GPU-ASUS-4070",
      brandSlug: "nvidia",
      categorySlug: "accessories",
      description:
        "Axial-tech fan design, 2.56-slot compact compatibility, and DLSS 3.5 AI frame generation for 1440p ultra gaming and rendering.",
      processor: "N/A",
      ram: "12GB GDDR6X",
      storage: "N/A",
      gpu: "NVIDIA GeForce RTX 4070 12GB",
      screenSize: "Component",
      refreshRate: "N/A",
      price: 62990,
      costPrice: 56000,
      discountPrice: 58490,
      stockQuantity: 7,
      condition: "Brand New",
      warranty: "3 Years Official ASUS India Warranty",
      featured: false,
      bestSeller: true,
      imageUrl: "/images/rtx-components.jpg",
      specs: {
        Chipset: "NVIDIA GeForce RTX 4070",
        VRAM: "12GB GDDR6X 192-bit",
        BoostClock: "2550 MHz (OC Mode)",
        Outputs: "1x HDMI 2.1a, 3x DisplayPort 1.4a",
      },
    },
  ];

  for (const p of productsData) {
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
              reason: "Initial catalog seed",
              performedById: admin.id,
            },
          },
        },
      });
      console.log(`Seeded product: ${created.name}`);
    }
  }

  // 6. Seed Site Settings
  await prisma.siteSetting.upsert({
    where: { key: "announcement_bar" },
    update: {},
    create: {
      key: "announcement_bar",
      valueJson: JSON.stringify({
        enabled: true,
        text: "ASUS Premium Store - UNIVERSE · Bhayandar West · Open Daily 10:30 AM – 10:00 PM · Call +91 97697 77115 for Live Floor Offers",
      }),
    },
  });

  console.log("Database seed completed successfully.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
