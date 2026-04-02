import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const format = new URL(req.url).searchParams.get("format") ?? "json";

  const invoices = await prisma.invoice.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  if (format === "csv") {
    const headers = ["id", "fileName", "status", "issuer", "taxId", "date", "total", "tax", "subtotal", "currency", "concept", "createdAt"];
    const sanitizeCsv = (str: string) => /^[=+@\-]/.test(str) ? `'${str}` : str;
    const rows = invoices.map((inv) =>
      headers.map((h) => {
        const val = (inv as Record<string, unknown>)[h];
        if (val == null) return "";
        const str = sanitizeCsv(String(val));
        return str.includes(",") || str.includes('"') || str.includes("\n")
          ? `"${str.replace(/"/g, '""')}"`
          : str;
      }).join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="facturas-${Date.now()}.csv"`,
      },
    });
  }

  return new NextResponse(JSON.stringify(invoices, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="facturas-${Date.now()}.json"`,
    },
  });
}
