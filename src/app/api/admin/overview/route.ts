import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/database/prisma";

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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
    prisma.order.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
      include: { items: true },
    }),
    prisma.inventoryMovement.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      include: { product: { select: { name: true, sku: true } } },
    }),
    prisma.broadcastCampaign.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
    }),
    prisma.sellRequest.count({ where: { status: "PENDING" } }),
    prisma.notification.count({ where: { isRead: false } }),
  ]);

  const revenue = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  return NextResponse.json({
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
}
