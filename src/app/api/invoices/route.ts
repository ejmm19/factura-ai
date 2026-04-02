import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") ?? "20", 10)));
  const sortBy = searchParams.get("sortBy") === "total" ? "total" : "createdAt";
  const order = searchParams.get("order") === "asc" ? "asc" : "desc";

  const where = { userId: session.user.id };
  const [invoices, total] = await Promise.all([
    prisma.invoice.findMany({
      where,
      orderBy: { [sortBy]: order },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.invoice.count({ where }),
  ]);

  const stats = await prisma.invoice.aggregate({
    where: { ...where, status: "DONE" },
    _count: true,
    _sum: { total: true },
  });

  return NextResponse.json({
    invoices,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    stats: {
      processedCount: stats._count,
      totalAmount: stats._sum.total,
    },
  });
}
