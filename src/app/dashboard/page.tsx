import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Decimal } from "@prisma/client/runtime/library";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { page?: string; sortBy?: string; order?: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const page = Math.max(1, parseInt(searchParams.page ?? "1", 10));
  const sortBy = searchParams.sortBy === "total" ? "total" : "createdAt";
  const order = (searchParams.order === "asc" ? "asc" : "desc") as "asc" | "desc";
  const limit = 10;

  const where = { userId: session.user.id };

  const [invoices, totalCount, stats] = await Promise.all([
    prisma.invoice.findMany({
      where,
      orderBy: { [sortBy]: order },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.invoice.count({ where }),
    prisma.invoice.aggregate({
      where: { ...where, status: "DONE" },
      _count: true,
      _sum: { total: true },
    }),
  ]);

  const pages = Math.ceil(totalCount / limit);

  function sortLink(field: string) {
    const newOrder = sortBy === field && order === "desc" ? "asc" : "desc";
    return `/dashboard?sortBy=${field}&order=${newOrder}&page=1`;
  }

  function pageLink(p: number) {
    return `/dashboard?sortBy=${sortBy}&order=${order}&page=${p}`;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-gray-900">FacturaAI</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">{session.user.email}</span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-gray-200 px-6 py-4">
            <p className="text-sm text-gray-500">Total facturas</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{totalCount}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 px-6 py-4">
            <p className="text-sm text-gray-500">Procesadas</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{stats._count}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 px-6 py-4">
            <p className="text-sm text-gray-500">Monto total</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {stats._sum.total
                ? Number(stats._sum.total as Decimal).toLocaleString("es-MX", { minimumFractionDigits: 2 })
                : "—"}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Historial de facturas</h2>
          <div className="flex items-center gap-2">
            <a
              href="/api/invoices/export?format=csv"
              className="text-sm text-gray-600 border border-gray-300 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Exportar CSV
            </a>
            <a
              href="/api/invoices/export?format=json"
              className="text-sm text-gray-600 border border-gray-300 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Exportar JSON
            </a>
            <Link
              href="/dashboard/upload"
              className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              + Subir factura
            </Link>
          </div>
        </div>

        {/* Table */}
        {invoices.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <p className="text-gray-400 mb-4">Aún no tienes facturas procesadas</p>
            <Link href="/dashboard/upload" className="text-blue-600 hover:underline text-sm font-medium">
              Sube tu primera factura →
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-6 py-3 font-medium text-gray-500">Archivo</th>
                  <th className="text-left px-6 py-3 font-medium text-gray-500">Emisor</th>
                  <th className="text-left px-6 py-3 font-medium text-gray-500">
                    <a href={sortLink("total")} className="hover:text-gray-700 flex items-center gap-1">
                      Total {sortBy === "total" ? (order === "desc" ? "↓" : "↑") : ""}
                    </a>
                  </th>
                  <th className="text-left px-6 py-3 font-medium text-gray-500">
                    <a href={sortLink("createdAt")} className="hover:text-gray-700 flex items-center gap-1">
                      Fecha {sortBy === "createdAt" ? (order === "desc" ? "↓" : "↑") : ""}
                    </a>
                  </th>
                  <th className="text-left px-6 py-3 font-medium text-gray-500">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-gray-50">
                    <td className="px-6 py-3">
                      <Link href={`/dashboard/invoices/${inv.id}`} className="text-blue-600 hover:underline">
                        {inv.fileName}
                      </Link>
                    </td>
                    <td className="px-6 py-3 text-gray-700">{inv.issuer ?? "—"}</td>
                    <td className="px-6 py-3 text-gray-700">
                      {inv.total
                        ? `${Number(inv.total).toLocaleString("es-MX", { minimumFractionDigits: 2 })} ${inv.currency ?? ""}`
                        : "—"}
                    </td>
                    <td className="px-6 py-3 text-gray-500">
                      {inv.createdAt.toLocaleDateString("es-MX")}
                    </td>
                    <td className="px-6 py-3">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        inv.status === "DONE" ? "bg-green-100 text-green-700" :
                        inv.status === "FAILED" ? "bg-red-100 text-red-700" :
                        inv.status === "PROCESSING" ? "bg-blue-100 text-blue-700" :
                        "bg-gray-100 text-gray-600"
                      }`}>
                        {inv.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            {pages > 1 && (
              <div className="px-6 py-3 border-t border-gray-100 flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  Página {page} de {pages} · {totalCount} facturas
                </p>
                <div className="flex gap-1">
                  {page > 1 && (
                    <a href={pageLink(page - 1)} className="text-sm px-3 py-1 border border-gray-200 rounded hover:bg-gray-50">
                      ← Anterior
                    </a>
                  )}
                  {page < pages && (
                    <a href={pageLink(page + 1)} className="text-sm px-3 py-1 border border-gray-200 rounded hover:bg-gray-50">
                      Siguiente →
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
