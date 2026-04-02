"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

interface InvoiceData {
  id: string;
  fileName: string;
  status: string;
  issuer: string | null;
  taxId: string | null;
  date: string | null;
  total: string | null;
  tax: string | null;
  subtotal: string | null;
  currency: string | null;
  concept: string | null;
  rawData: Record<string, unknown> | null;
}

const FIELD_LABELS: Record<string, string> = {
  issuer: "Emisor",
  taxId: "RFC / RUC",
  date: "Fecha",
  total: "Total",
  tax: "IVA / Impuesto",
  subtotal: "Subtotal",
  currency: "Moneda",
  concept: "Concepto",
};

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [invoice, setInvoice] = useState<InvoiceData | null>(null);
  const [edits, setEdits] = useState<Partial<InvoiceData>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    fetch(`/api/invoices/${id}`)
      .then((r) => r.json())
      .then((d) => { setInvoice(d.invoice); setEdits({}); })
      .catch(() => router.push("/dashboard"));
  }, [id, router]);

  function getValue(key: string): string {
    const editVal = (edits as Record<string, string | null>)[key];
    if (editVal !== undefined) return editVal ?? "";
    const base = (invoice as Record<string, string | null> | null)?.[key];
    return base ?? "";
  }

  function setValue(key: string, val: string) {
    setEdits((prev) => ({ ...prev, [key]: val || null }));
    setSaved(false);
  }

  async function handleSave() {
    setSaving(true);
    setSaveError("");
    const res = await fetch(`/api/invoices/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(edits),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setSaveError(data.error || "Error al guardar");
      return;
    }
    setSaved(true);
    setEdits({});
    const r = await fetch(`/api/invoices/${id}`);
    const d = await r.json();
    setInvoice(d.invoice);
  }

  if (!invoice) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-400">Cargando...</p>
      </div>
    );
  }

  const displayFields = Object.keys(FIELD_LABELS);
  const hasEdits = Object.keys(edits).length > 0;
  const invoiceNumber = (invoice.rawData as Record<string, string> | null)?.invoiceNumber;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-4">
        <Link href="/dashboard" className="text-sm text-blue-600 hover:underline">
          ← Dashboard
        </Link>
        <h1 className="text-lg font-semibold text-gray-900 flex-1">FacturaAI</h1>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{invoice.fileName}</h2>
            {invoiceNumber && (
              <p className="text-sm text-gray-500 mt-0.5">Folio: {invoiceNumber}</p>
            )}
          </div>
          <span
            className={`text-xs font-medium px-2.5 py-1 rounded-full ${
              invoice.status === "DONE"
                ? "bg-green-100 text-green-700"
                : invoice.status === "FAILED"
                ? "bg-red-100 text-red-700"
                : "bg-yellow-100 text-yellow-700"
            }`}
          >
            {invoice.status}
          </span>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-700">Datos extraídos</h3>
          </div>
          <div className="divide-y divide-gray-100">
            {displayFields.map((key) => (
              <div key={key} className="flex items-center px-6 py-3 gap-4">
                <span className="text-sm text-gray-500 w-36 shrink-0">{FIELD_LABELS[key]}</span>
                <input
                  type={key === "date" ? "date" : "text"}
                  value={getValue(key)}
                  onChange={(e) => setValue(key, e.target.value)}
                  className="flex-1 text-sm text-gray-900 bg-transparent border border-transparent rounded px-2 py-1 hover:border-gray-200 focus:border-blue-400 focus:outline-none focus:bg-blue-50 transition-colors"
                  placeholder="—"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <button
            onClick={handleSave}
            disabled={!hasEdits || saving}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {saving ? "Guardando..." : "Guardar cambios"}
          </button>
          {saved && <span className="text-sm text-green-600">Guardado</span>}
          {saveError && <span className="text-sm text-red-600">{saveError}</span>}
        </div>
      </main>
    </div>
  );
}
