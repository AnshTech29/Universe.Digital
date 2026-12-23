import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/database/prisma";

export async function GET(req: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const q = req.nextUrl.searchParams.get("q")?.trim();
  const segment = req.nextUrl.searchParams.get("segment");
  const format = req.nextUrl.searchParams.get("format");

  const customers = await prisma.user.findMany({
    where: {
      role: "CUSTOMER",
      ...(segment && segment !== "all" ? { segment } : {}),
      ...(q
        ? {
            OR: [{ name: { contains: q } }, { email: { contains: q } }, { phone: { contains: q } }],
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
    return new NextResponse(header + rows, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="universe-digital-customers.csv"',
      },
    });
  }

  return NextResponse.json({ customers: enriched });
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  if (!body.customerId) {
    return NextResponse.json({ error: "customerId is required" }, { status: 400 });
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

  return NextResponse.json({ customer: updated });
}
