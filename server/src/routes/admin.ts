import { Router } from "express";
import { z } from "zod";
import { isEmailLiveConfigured, sendEmailMessage } from "../lib/mailer.js";
import { notifyCustomer } from "../lib/notifications.js";
import { prisma } from "../lib/prisma.js";
import { computeStockStatus, slugify } from "../lib/utils.js";
import { isWhatsAppLiveConfigured, sendWhatsAppMessage } from "../lib/whatsapp.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();
router.use(requireAdmin);

// Overview
router.get("/overview", async (_req, res, next) => {
  try {
    const [
      totalProducts,
      availableProducts,
      lowStockProducts,
      outOfStockProducts,
      totalCustomers,
      totalOrders,
      pendingOrders,
      paidOrders,
      recentOrders,
      recentMovements,
      recentBroadcasts,
      pendingSellRequests,
      unreadNotifications,
    ] = await Promise.all([
      prisma.product.count({ where: { archived: false } }),
      prisma.product.count({ where: { archived: false, stockStatus: "IN_STOCK" } }),
      prisma.product.count({ where: { archived: false, stockStatus: "LOW_STOCK" } }),
      prisma.product.count({ where: { archived: false, stockStatus: "OUT_OF_STOCK" } }),
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.order.count(),
      prisma.order.count({ where: { fulfillmentStatus: "PENDING" } }),
      prisma.order.findMany({
        where: { paymentStatus: { in: ["PAID", "PENDING"] }, fulfillmentStatus: { not: "CANCELLED" } },
        select: { totalAmount: true },
      }),
      prisma.order.findMany({ take: 6, orderBy: { createdAt: "desc" }, include: { items: true } }),
      prisma.inventoryMovement.findMany({
        take: 8,
        orderBy: { createdAt: "desc" },
        include: { product: { select: { name: true, sku: true } } },
      }),
      prisma.broadcastCampaign.findMany({ take: 5, orderBy: { createdAt: "desc" } }),
      prisma.sellRequest.count({ where: { status: "PENDING" } }),
      prisma.notification.count({ where: { isRead: false } }),
    ]);

    const revenue = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);

    res.json({
      stats: {
        totalProducts,
        availableProducts,
        lowStockProducts,
        outOfStockProducts,
        totalCustomers,
        totalOrders,
        pendingOrders,
        pendingSellRequests,
        unreadNotifications,
        revenue,
      },
      recentOrders,
      recentMovements,
      recentBroadcasts,
    });
  } catch (err) {
    next(err);
  }
});

// Products
router.get("/products", async (req, res, next) => {
  try {
    const includeArchived = req.query.archived === "true";
    const q = req.query.q ? String(req.query.q).trim() : undefined;

    const products = await prisma.product.findMany({
      where: {
        ...(includeArchived ? {} : { archived: false }),
        ...(q
          ? {
              OR: [
                { name: { contains: q, mode: "insensitive" } },
                { sku: { contains: q, mode: "insensitive" } },
                { modelNumber: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: {
        brand: true,
        category: true,
        images: { orderBy: { displayOrder: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({ products });
  } catch (err) {
    next(err);
  }
});

const createProductSchema = z.object({
  name: z.string().min(2),
  modelNumber: z.string().min(1),
  sku: z.string().min(2),
  brandId: z.string().min(1),
  categoryId: z.string().min(1),
  description: z.string().min(5),
  processor: z.string().optional(),
  ram: z.string().optional(),
  storage: z.string().optional(),
  gpu: z.string().optional(),
  screenSize: z.string().optional(),
  refreshRate: z.string().optional(),
  specsJson: z.string().optional(),
  price: z.number().int().positive(),
  costPrice: z.number().int().nonnegative().optional().nullable(),
  discountPrice: z.number().int().positive().optional().nullable(),
  stockQuantity: z.number().int().min(0),
  lowStockLimit: z.number().int().min(0).default(3),
  condition: z.string().default("Brand New"),
  warranty: z.string().default("1 Year Official Brand Warranty"),
  featured: z.boolean().default(false),
  bestSeller: z.boolean().default(false),
  imageUrls: z.array(z.string()).default([]),
});

router.post("/products", async (req, res, next) => {
  try {
    const admin = req.sessionUser!;
    const body = req.body;
    const parsed = createProductSchema.safeParse({
      ...body,
      price: Number(body.price),
      costPrice: body.costPrice ? Number(body.costPrice) : null,
      discountPrice: body.discountPrice ? Number(body.discountPrice) : null,
      stockQuantity: Number(body.stockQuantity),
      lowStockLimit: body.lowStockLimit !== undefined ? Number(body.lowStockLimit) : 3,
    });

    if (!parsed.success) {
      res.status(400).json({ error: "Invalid product payload", issues: parsed.error.flatten() });
      return;
    }

    const baseSlug = slugify(parsed.data.name);
    const existingSlug = await prisma.product.findUnique({ where: { slug: baseSlug } });
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;
    const stockStatus = computeStockStatus(parsed.data.stockQuantity, parsed.data.lowStockLimit);

    const product = await prisma.product.create({
      data: {
        name: parsed.data.name.trim(),
        slug,
        modelNumber: parsed.data.modelNumber.trim(),
        sku: parsed.data.sku.trim().toUpperCase(),
        brandId: parsed.data.brandId,
        categoryId: parsed.data.categoryId,
        description: parsed.data.description.trim(),
        processor: parsed.data.processor?.trim() || null,
        ram: parsed.data.ram?.trim() || null,
        storage: parsed.data.storage?.trim() || null,
        gpu: parsed.data.gpu?.trim() || null,
        screenSize: parsed.data.screenSize?.trim() || null,
        refreshRate: parsed.data.refreshRate?.trim() || null,
        specsJson: parsed.data.specsJson || "{}",
        price: parsed.data.price,
        costPrice: parsed.data.costPrice ?? null,
        discountPrice: parsed.data.discountPrice ?? null,
        stockQuantity: parsed.data.stockQuantity,
        lowStockLimit: parsed.data.lowStockLimit,
        stockStatus,
        condition: parsed.data.condition,
        warranty: parsed.data.warranty,
        featured: parsed.data.featured,
        bestSeller: parsed.data.bestSeller,
        images: {
          create: parsed.data.imageUrls.map((url, idx) => ({
            imageUrl: url,
            altText: `${parsed.data.name} image ${idx + 1}`,
            viewType: idx === 0 ? "front" : "detail",
            displayOrder: idx,
          })),
        },
        inventoryMovements: {
          create: {
            movementType: "INITIAL",
            quantityChange: parsed.data.stockQuantity,
            previousQty: 0,
            newQty: parsed.data.stockQuantity,
            reason: "Product created by admin",
            performedById: admin.userId,
          },
        },
      },
      include: { brand: true, category: true, images: true },
    });

    await prisma.auditLog.create({
      data: {
        actorId: admin.userId,
        action: "CREATE_PRODUCT",
        entityType: "Product",
        entityId: product.id,
        detailsJson: JSON.stringify({ sku: product.sku, stockQuantity: product.stockQuantity }),
      },
    });

    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
});

router.patch("/products/:id", async (req, res, next) => {
  try {
    const admin = req.sessionUser!;
    const { id } = req.params;
    const body = req.body;

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: "Product not found" });
      return;
    }

    const nextQty = body.stockQuantity !== undefined ? Number(body.stockQuantity) : existing.stockQuantity;
    const lowLimit = body.lowStockLimit !== undefined ? Number(body.lowStockLimit) : existing.lowStockLimit;
    const stockStatus = computeStockStatus(nextQty, lowLimit);

    const updated = await prisma.$transaction(async (tx) => {
      const prod = await tx.product.update({
        where: { id },
        data: {
          name: body.name ?? existing.name,
          modelNumber: body.modelNumber ?? existing.modelNumber,
          sku: body.sku ?? existing.sku,
          brandId: body.brandId ?? existing.brandId,
          categoryId: body.categoryId ?? existing.categoryId,
          description: body.description ?? existing.description,
          processor: body.processor !== undefined ? body.processor : existing.processor,
          ram: body.ram !== undefined ? body.ram : existing.ram,
          storage: body.storage !== undefined ? body.storage : existing.storage,
          gpu: body.gpu !== undefined ? body.gpu : existing.gpu,
          screenSize: body.screenSize !== undefined ? body.screenSize : existing.screenSize,
          refreshRate: body.refreshRate !== undefined ? body.refreshRate : existing.refreshRate,
          price: body.price !== undefined ? Number(body.price) : existing.price,
          costPrice: body.costPrice !== undefined ? (body.costPrice ? Number(body.costPrice) : null) : existing.costPrice,
          discountPrice:
            body.discountPrice !== undefined
              ? body.discountPrice
                ? Number(body.discountPrice)
                : null
              : existing.discountPrice,
          stockQuantity: nextQty,
          lowStockLimit: lowLimit,
          stockStatus,
          condition: body.condition ?? existing.condition,
          warranty: body.warranty ?? existing.warranty,
          featured: body.featured !== undefined ? Boolean(body.featured) : existing.featured,
          bestSeller: body.bestSeller !== undefined ? Boolean(body.bestSeller) : existing.bestSeller,
          archived: body.archived !== undefined ? Boolean(body.archived) : existing.archived,
        },
        include: { brand: true, category: true, images: true },
      });

      if (nextQty !== existing.stockQuantity) {
        await tx.inventoryMovement.create({
          data: {
            productId: id,
            movementType: "MANUAL_ADJUSTMENT",
            quantityChange: nextQty - existing.stockQuantity,
            previousQty: existing.stockQuantity,
            newQty: nextQty,
            reason: body.adjustmentReason || "Admin product update",
            performedById: admin.userId,
          },
        });
      }

      return prod;
    });

    res.json({ product: updated });
  } catch (err) {
    next(err);
  }
});

router.delete("/products/:id", async (req, res, next) => {
  try {
    await prisma.product.update({
      where: { id: req.params.id },
      data: { archived: true },
    });
    res.json({ archived: true });
  } catch (err) {
    next(err);
  }
});

// Inventory
router.get("/inventory", async (req, res, next) => {
  try {
    const filter = req.query.filter ? String(req.query.filter) : undefined;
    const format = req.query.format ? String(req.query.format) : undefined;

    const products = await prisma.product.findMany({
      where: {
        archived: false,
        ...(filter === "low" ? { stockStatus: "LOW_STOCK" } : {}),
        ...(filter === "out" ? { stockStatus: "OUT_OF_STOCK" } : {}),
      },
      include: { brand: true, category: true },
      orderBy: [{ stockQuantity: "asc" }, { name: "asc" }],
    });

    if (format === "csv") {
      const header = "SKU,Name,Category,Brand,StockQuantity,LowStockLimit,StockStatus,PriceINR\n";
      const rows = products
        .map(
          (p) =>
            `"${p.sku}","${p.name.replace(/"/g, '""')}","${p.category.name}","${p.brand.name}",${p.stockQuantity},${p.lowStockLimit},"${p.stockStatus}",${p.price}`
        )
        .join("\n");
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", 'attachment; filename="universe-digital-inventory.csv"');
      res.send(header + rows);
      return;
    }

    const movements = await prisma.inventoryMovement.findMany({
      take: 40,
      orderBy: { createdAt: "desc" },
      include: {
        product: { select: { name: true, sku: true } },
        performedBy: { select: { name: true } },
      },
    });

    res.json({ products, movements });
  } catch (err) {
    next(err);
  }
});

const adjustSchema = z.object({
  productId: z.string().min(1),
  newQuantity: z.number().int().min(0),
  reason: z.string().min(2),
});

router.post("/inventory", async (req, res, next) => {
  try {
    const admin = req.sessionUser!;
    const parsed = adjustSchema.safeParse({
      ...req.body,
      newQuantity: Number(req.body?.newQuantity),
    });
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid stock adjustment" });
      return;
    }

    const existing = await prisma.product.findUnique({ where: { id: parsed.data.productId } });
    if (!existing) {
      res.status(404).json({ error: "Product not found" });
      return;
    }

    const delta = parsed.data.newQuantity - existing.stockQuantity;
    const stockStatus = computeStockStatus(parsed.data.newQuantity, existing.lowStockLimit);

    const updated = await prisma.$transaction(async (tx) => {
      const prod = await tx.product.update({
        where: { id: existing.id },
        data: { stockQuantity: parsed.data.newQuantity, stockStatus },
      });

      await tx.inventoryMovement.create({
        data: {
          productId: existing.id,
          movementType: delta >= 0 ? "RESTOCK" : "MANUAL_ADJUSTMENT",
          quantityChange: delta,
          previousQty: existing.stockQuantity,
          newQty: parsed.data.newQuantity,
          reason: parsed.data.reason,
          performedById: admin.userId,
        },
      });

      return prod;
    });

    res.json({ product: updated });
  } catch (err) {
    next(err);
  }
});

// Orders
router.get("/orders", async (req, res, next) => {
  try {
    const status = req.query.status ? String(req.query.status) : undefined;
    const orders = await prisma.order.findMany({
      where: status && status !== "ALL" ? { fulfillmentStatus: status } : {},
      include: { items: true, payments: true },
      orderBy: { createdAt: "desc" },
    });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

router.patch("/orders/:id", async (req, res, next) => {
  try {
    const admin = req.sessionUser!;
    const { id } = req.params;
    const body = req.body;

    const existing = await prisma.order.findUnique({ where: { id }, include: { items: true } });
    if (!existing) {
      res.status(404).json({ error: "Order not found" });
      return;
    }

    const nextFulfillment = body.fulfillmentStatus || existing.fulfillmentStatus;
    const shouldRestoreStock =
      (nextFulfillment === "CANCELLED" || nextFulfillment === "RETURNED") &&
      existing.fulfillmentStatus !== "CANCELLED" &&
      existing.fulfillmentStatus !== "RETURNED";

    const updated = await prisma.$transaction(async (tx) => {
      if (shouldRestoreStock) {
        for (const item of existing.items) {
          const prod = await tx.product.findUnique({ where: { id: item.productId } });
          if (prod) {
            const newQty = prod.stockQuantity + item.quantity;
            await tx.product.update({
              where: { id: prod.id },
              data: {
                stockQuantity: newQty,
                stockStatus: computeStockStatus(newQty, prod.lowStockLimit),
              },
            });
            await tx.inventoryMovement.create({
              data: {
                productId: prod.id,
                movementType: "ORDER_RESTORE",
                quantityChange: item.quantity,
                previousQty: prod.stockQuantity,
                newQty,
                reason: `Order ${existing.orderNumber} ${nextFulfillment}`,
                performedById: admin.userId,
              },
            });
          }
        }
      }

      return tx.order.update({
        where: { id },
        data: {
          fulfillmentStatus: nextFulfillment,
          paymentStatus: body.paymentStatus || existing.paymentStatus,
          trackingNumber: body.trackingNumber !== undefined ? body.trackingNumber : existing.trackingNumber,
          courierName: body.courierName !== undefined ? body.courierName : existing.courierName,
          estimatedDelivery:
            body.estimatedDelivery !== undefined ? body.estimatedDelivery : existing.estimatedDelivery,
          notes: body.notes !== undefined ? body.notes : existing.notes,
        },
        include: { items: true },
      });
    });

    if (updated.customerId) {
      const etaText = updated.estimatedDelivery
        ? ` Estimated delivery: ${updated.estimatedDelivery}.`
        : "";
      const trackingText = updated.trackingNumber
        ? ` Tracking: ${updated.courierName || "Courier"} #${updated.trackingNumber}.`
        : "";
      await notifyCustomer({
        userId: updated.customerId,
        type: "ORDER",
        title: `Order ${updated.orderNumber} · ${updated.fulfillmentStatus}`,
        message: `Your order status is now ${updated.fulfillmentStatus}.${etaText}${trackingText}`,
        linkUrl: `/track-order?orderNumber=${updated.orderNumber}`,
      });
    }

    res.json({ order: updated });
  } catch (err) {
    next(err);
  }
});

// Customers
router.get("/customers", async (req, res, next) => {
  try {
    const q = req.query.q ? String(req.query.q).trim() : undefined;
    const segment = req.query.segment ? String(req.query.segment) : undefined;
    const format = req.query.format ? String(req.query.format) : undefined;

    const customers = await prisma.user.findMany({
      where: {
        role: "CUSTOMER",
        ...(segment && segment !== "all" ? { segment } : {}),
        ...(q
          ? {
              OR: [
                { name: { contains: q, mode: "insensitive" } },
                { email: { contains: q, mode: "insensitive" } },
                { phone: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        segment: true,
        emailOptIn: true,
        whatsappOptIn: true,
        adminNotes: true,
        createdAt: true,
        orders: {
          select: { id: true, orderNumber: true, totalAmount: true, fulfillmentStatus: true, createdAt: true },
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const enriched = customers.map((c) => ({
      ...c,
      totalOrders: c.orders.length,
      totalSpent: c.orders
        .filter((o) => o.fulfillmentStatus !== "CANCELLED")
        .reduce((sum, o) => sum + o.totalAmount, 0),
    }));

    if (format === "csv") {
      const header = "Name,Email,Phone,Segment,EmailOptIn,WhatsAppOptIn,TotalOrders,TotalSpentINR,JoinedAt\n";
      const rows = enriched
        .map(
          (c) =>
            `"${c.name.replace(/"/g, '""')}","${c.email}","${c.phone || ""}","${c.segment}",${c.emailOptIn},${c.whatsappOptIn},${c.totalOrders},${c.totalSpent},"${c.createdAt.toISOString()}"`
        )
        .join("\n");
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", 'attachment; filename="universe-digital-customers.csv"');
      res.send(header + rows);
      return;
    }

    res.json({ customers: enriched });
  } catch (err) {
    next(err);
  }
});

router.patch("/customers", async (req, res, next) => {
  try {
    const body = req.body;
    if (!body.customerId) {
      res.status(400).json({ error: "customerId is required" });
      return;
    }

    const updated = await prisma.user.update({
      where: { id: body.customerId },
      data: {
        adminNotes: body.adminNotes !== undefined ? body.adminNotes : undefined,
        segment: body.segment !== undefined ? body.segment : undefined,
        emailOptIn: body.emailOptIn !== undefined ? Boolean(body.emailOptIn) : undefined,
        whatsappOptIn: body.whatsappOptIn !== undefined ? Boolean(body.whatsappOptIn) : undefined,
      },
      select: {
        id: true,
        name: true,
        email: true,
        segment: true,
        emailOptIn: true,
        whatsappOptIn: true,
        adminNotes: true,
      },
    });

    res.json({ customer: updated });
  } catch (err) {
    next(err);
  }
});

// Sell Requests
router.get("/sell-requests", async (_req, res, next) => {
  try {
    const sellRequests = await prisma.sellRequest.findMany({
      include: { images: true },
      orderBy: { createdAt: "desc" },
    });
    res.json({ sellRequests });
  } catch (err) {
    next(err);
  }
});

router.patch("/sell-requests/:id", async (req, res, next) => {
  try {
    const admin = req.sessionUser!;
    const { id } = req.params;
    const body = req.body;

    const existing = await prisma.sellRequest.findUnique({ where: { id }, include: { images: true } });
    if (!existing) {
      res.status(404).json({ error: "Sell request not found" });
      return;
    }

    const updated = await prisma.sellRequest.update({
      where: { id },
      data: {
        status: body.status ?? existing.status,
        offeredPrice: body.offeredPrice !== undefined ? Number(body.offeredPrice) : existing.offeredPrice,
        adminNotes: body.adminNotes !== undefined ? body.adminNotes : existing.adminNotes,
      },
      include: { images: true },
    });

    if (body.convertToInventory && !existing.acquiredProductId) {
      const fallbackCategory = await prisma.category.findFirst({ orderBy: { displayOrder: "asc" } });
      const fallbackBrand =
        (await prisma.brand.findFirst({ where: { name: { contains: existing.brand, mode: "insensitive" } } })) ||
        (await prisma.brand.findFirst());

      if (fallbackCategory && fallbackBrand) {
        const sellingPrice = Number(body.sellingPrice) || updated.offeredPrice || updated.expectedPrice;
        const sku = `USED-${existing.requestNumber}`;
        const slug = `${slugify(`${existing.brand}-${existing.model}`)}-${Date.now().toString().slice(-4)}`;

        const createdProduct = await prisma.product.create({
          data: {
            name: `${existing.brand} ${existing.model} (Certified Pre-Owned)`,
            slug,
            modelNumber: existing.model,
            sku,
            brandId: fallbackBrand.id,
            categoryId: fallbackCategory.id,
            description: existing.description,
            processor: existing.processor,
            ram: existing.ram,
            storage: existing.storage,
            price: sellingPrice,
            costPrice: updated.offeredPrice || updated.expectedPrice,
            stockQuantity: 1,
            stockStatus: "LOW_STOCK",
            condition: `Pre-Owned (${existing.condition})`,
            warranty: "3 Months Store Testing Warranty",
            images: {
              create: existing.images.map((img, i) => ({
                imageUrl: img.imageUrl,
                altText: `${existing.brand} ${existing.model}`,
                viewType: i === 0 ? "front" : "detail",
                displayOrder: i,
              })),
            },
            inventoryMovements: {
              create: {
                movementType: "ACQUISITION",
                quantityChange: 1,
                previousQty: 0,
                newQty: 1,
                reason: `Acquired from Sell Request ${existing.requestNumber}`,
                performedById: admin.userId,
              },
            },
          },
        });

        const finalReq = await prisma.sellRequest.update({
          where: { id },
          data: { status: "ACQUIRED", acquiredProductId: createdProduct.id },
          include: { images: true },
        });

        res.json({ sellRequest: finalReq, createdProduct });
        return;
      }
    }

    if (updated.customerId) {
      const offerText = updated.offeredPrice
        ? ` Buyback offer: ₹${updated.offeredPrice.toLocaleString("en-IN")}.`
        : "";
      await notifyCustomer({
        userId: updated.customerId,
        type: "SELL_REQUEST",
        title: `Trade-In ${updated.requestNumber} · ${updated.status}`,
        message: `Your ${updated.brand} ${updated.model} request status is now ${updated.status}.${offerText}`,
        linkUrl: "/account",
      });
    }

    res.json({ sellRequest: updated });
  } catch (err) {
    next(err);
  }
});

// Service Bookings
router.get("/service-bookings", async (_req, res, next) => {
  try {
    const bookings = await prisma.serviceBooking.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json({ bookings });
  } catch (err) {
    next(err);
  }
});

router.patch("/service-bookings/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const body = req.body;
    const existing = await prisma.serviceBooking.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: "Service booking not found" });
      return;
    }

    const updated = await prisma.serviceBooking.update({
      where: { id },
      data: {
        status: body.status ?? existing.status,
        technicianName: body.technicianName !== undefined ? body.technicianName : existing.technicianName,
        technicianPhone: body.technicianPhone !== undefined ? body.technicianPhone : existing.technicianPhone,
        estimatedArrival: body.estimatedArrival !== undefined ? body.estimatedArrival : existing.estimatedArrival,
        adminNotes: body.adminNotes !== undefined ? body.adminNotes : existing.adminNotes,
      },
    });

    if (updated.customerId) {
      let title = `Service ${updated.bookingNumber} · ${updated.status}`;
      let msg = `Your ${updated.serviceType} booking status is ${updated.status}.`;

      if (updated.status === "TECHNICIAN_UNAVAILABLE") {
        title = `Technician Unavailable · ${updated.bookingNumber}`;
        msg = updated.adminNotes
          ? `Technician is currently unavailable: ${updated.adminNotes}`
          : `Our technician is currently unavailable for the requested slot. Please check your account or call +91 97697 77115 to reschedule.`;
      } else if (updated.status === "ON_THE_WAY" || updated.status === "TECHNICIAN_ASSIGNED") {
        const tech = updated.technicianName ? `${updated.technicianName}` : "Our technician";
        const eta = updated.estimatedArrival ? ` and will reach your destination at ${updated.estimatedArrival}` : "";
        title = `Technician Update · ${updated.bookingNumber}`;
        msg = `${tech} is ${updated.status === "ON_THE_WAY" ? "on the way" : "assigned"}${eta}.${updated.technicianPhone ? ` Contact: ${updated.technicianPhone}` : ""}`;
      } else if (updated.estimatedArrival) {
        msg = `Status: ${updated.status}. Expected arrival: ${updated.estimatedArrival}.`;
      }

      await notifyCustomer({
        userId: updated.customerId,
        type: "SERVICE_BOOKING",
        title,
        message: msg,
        linkUrl: "/account",
      });
    }

    res.json({ booking: updated });
  } catch (err) {
    next(err);
  }
});

// Quotes
router.get("/quotes", async (_req, res, next) => {
  try {
    const quotes = await prisma.quoteRequest.findMany({ orderBy: { createdAt: "desc" } });
    res.json({ quotes });
  } catch (err) {
    next(err);
  }
});

// Broadcasts
router.get("/broadcasts", async (_req, res, next) => {
  try {
    const campaigns = await prisma.broadcastCampaign.findMany({
      include: { recipients: { orderBy: { sentAt: "desc" }, take: 25 } },
      orderBy: { createdAt: "desc" },
    });

    const optedInCounts = {
      email: await prisma.user.count({ where: { role: "CUSTOMER", emailOptIn: true } }),
      whatsapp: await prisma.user.count({
        where: { role: "CUSTOMER", whatsappOptIn: true, phone: { not: null } },
      }),
    };

    res.json({
      campaigns,
      optedInCounts,
      providerStatus: {
        emailLive: isEmailLiveConfigured(),
        whatsappLive: isWhatsAppLiveConfigured(),
      },
    });
  } catch (err) {
    next(err);
  }
});

const createBroadcastSchema = z.object({
  name: z.string().min(2),
  channel: z.enum(["EMAIL", "WHATSAPP"]),
  templateName: z.string().optional(),
  subject: z.string().optional(),
  message: z.string().min(5),
  attachmentUrl: z.string().optional().nullable(),
  attachmentName: z.string().optional().nullable(),
  attachmentType: z.enum(["IMAGE", "PDF"]).optional().nullable(),
  targetSegment: z.string().default("all_opted_in"),
  scheduledAt: z.string().optional().nullable(),
});

router.post("/broadcasts", async (req, res, next) => {
  try {
    const admin = req.sessionUser!;
    const parsed = createBroadcastSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid broadcast campaign fields", issues: parsed.error.flatten() });
      return;
    }

    const campaign = await prisma.broadcastCampaign.create({
      data: {
        name: parsed.data.name.trim(),
        channel: parsed.data.channel,
        templateName: parsed.data.templateName?.trim() || null,
        subject: parsed.data.subject?.trim() || parsed.data.name.trim(),
        message: parsed.data.message.trim(),
        attachmentUrl: parsed.data.attachmentUrl || null,
        attachmentName: parsed.data.attachmentName || null,
        attachmentType: parsed.data.attachmentType || null,
        targetSegment: parsed.data.targetSegment,
        status: parsed.data.scheduledAt ? "SCHEDULED" : "DRAFT",
        scheduledAt: parsed.data.scheduledAt ? new Date(parsed.data.scheduledAt) : null,
        createdById: admin.userId,
      },
    });

    res.status(201).json({ campaign });
  } catch (err) {
    next(err);
  }
});

router.post("/broadcasts/:id/send", async (req, res, next) => {
  try {
    const campaign = await prisma.broadcastCampaign.findUnique({ where: { id: req.params.id } });
    if (!campaign) {
      res.status(404).json({ error: "Campaign not found" });
      return;
    }

    const segmentFilter =
      campaign.targetSegment !== "all_opted_in" && campaign.targetSegment !== "previous_customers"
        ? { segment: campaign.targetSegment }
        : {};

    const recipients = await prisma.user.findMany({
      where: {
        role: "CUSTOMER",
        ...segmentFilter,
        ...(campaign.channel === "EMAIL"
          ? { emailOptIn: true }
          : { whatsappOptIn: true, phone: { not: null } }),
        ...(campaign.targetSegment === "previous_customers" ? { orders: { some: {} } } : {}),
      },
    });

    if (recipients.length === 0) {
      res.status(400).json({ error: "No opted-in recipients match the selected channel and segment." });
      return;
    }

    await prisma.broadcastCampaign.update({
      where: { id: campaign.id },
      data: { status: "SENDING", totalRecipients: recipients.length },
    });

    let sentCount = 0;
    let failedCount = 0;
    let usedSandbox = false;

    for (const r of recipients) {
      const contact = campaign.channel === "EMAIL" ? r.email : r.phone || "";
      if (!contact) {
        failedCount += 1;
        continue;
      }

      const personalizedText = campaign.message.replace(/\{\{name\}\}/gi, r.name);

      if (campaign.channel === "EMAIL") {
        const html = `
          <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;background:#090909;color:#ffffff;padding:28px;border-radius:12px;border:1px solid #292929;">
            <h2 style="color:#FF9933;margin-top:0;">${campaign.subject || campaign.name}</h2>
            <p style="color:#e4e4e7;line-height:1.6;">Hi ${r.name},</p>
            <p style="color:#e4e4e7;line-height:1.6;">${personalizedText.replace(/\n/g, "<br/>")}</p>
            ${campaign.attachmentUrl && campaign.attachmentType === "IMAGE" ? `<img src="${campaign.attachmentUrl}" alt="Campaign Banner" style="max-width:100%;border-radius:8px;margin-top:16px;" />` : ""}
            <hr style="border-color:#292929;margin:24px 0;" />
            <p style="font-size:12px;color:#a1a1aa;">ASUS Premium Store - UNIVERSE (Universe.Digital) · Bhayandar West · +91 97697 77115</p>
          </div>
        `;
        const result = await sendEmailMessage({
          to: r.email,
          subject: campaign.subject || campaign.name,
          html,
          text: personalizedText,
          attachmentUrl: campaign.attachmentUrl,
          attachmentName: campaign.attachmentName,
        });

        if (result.isSandbox) usedSandbox = true;
        if (result.success) sentCount += 1;
        else failedCount += 1;

        await prisma.broadcastRecipient.create({
          data: {
            campaignId: campaign.id,
            customerId: r.id,
            recipientName: r.name,
            recipientContact: r.email,
            deliveryStatus: result.success ? (result.isSandbox ? "SENT_SANDBOX" : "SENT") : "FAILED",
            providerMessageId: result.providerMessageId,
            errorMessage: result.error || null,
            sentAt: new Date(),
          },
        });
      } else {
        const result = await sendWhatsAppMessage({
          toPhone: contact,
          message: personalizedText,
          templateName: campaign.templateName,
          attachmentUrl: campaign.attachmentUrl,
          attachmentType: campaign.attachmentType,
        });

        if (result.isSandbox) usedSandbox = true;
        if (result.success) sentCount += 1;
        else failedCount += 1;

        await prisma.broadcastRecipient.create({
          data: {
            campaignId: campaign.id,
            customerId: r.id,
            recipientName: r.name,
            recipientContact: contact,
            deliveryStatus: result.success ? (result.isSandbox ? "SENT_SANDBOX" : "SENT") : "FAILED",
            providerMessageId: result.providerMessageId,
            errorMessage: result.error || null,
            sentAt: new Date(),
          },
        });
      }
    }

    const finalStatus =
      failedCount === recipients.length
        ? "FAILED"
        : failedCount > 0
        ? "PARTIAL"
        : usedSandbox
        ? "COMPLETED_SANDBOX"
        : "COMPLETED";

    const updated = await prisma.broadcastCampaign.update({
      where: { id: campaign.id },
      data: {
        status: finalStatus,
        sentAt: new Date(),
        sentCount,
        deliveredCount: usedSandbox ? 0 : sentCount,
        failedCount,
      },
      include: { recipients: true },
    });

    res.json({ campaign: updated, isSandbox: usedSandbox });
  } catch (err) {
    next(err);
  }
});

// Settings
router.get("/settings", async (_req, res, next) => {
  try {
    const settings = await prisma.siteSetting.findMany();
    const map: Record<string, unknown> = {};
    for (const s of settings) {
      try {
        map[s.key] = JSON.parse(s.valueJson);
      } catch {
        map[s.key] = s.valueJson;
      }
    }
    res.json({ settings: map });
  } catch (err) {
    next(err);
  }
});

router.post("/settings", async (req, res, next) => {
  try {
    const body = req.body;
    if (!body.key) {
      res.status(400).json({ error: "Setting key is required" });
      return;
    }

    const saved = await prisma.siteSetting.upsert({
      where: { key: body.key },
      update: { valueJson: JSON.stringify(body.value) },
      create: { key: body.key, valueJson: JSON.stringify(body.value) },
    });

    res.json({ setting: saved });
  } catch (err) {
    next(err);
  }
});

export default router;
