"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

export default function PricingPage() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);

  async function handleUpgrade() {
    if (!session) {
      window.location.href = "/login";
      return;
    }
    setLoading(true);
    const res = await fetch("/api/stripe/checkout", { method: "POST" });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
    else setLoading(false);
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <Link href="/" className="text-lg font-semibold text-gray-900">FacturaAI</Link>
        {session ? (
          <Link href="/dashboard" className="text-sm text-blue-600 hover:underline">Dashboard</Link>
        ) : (
          <Link href="/login" className="text-sm text-blue-600 hover:underline">Iniciar sesión</Link>
        )}
      </header>

      <main className="flex-1 max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-3xl font-bold text-gray-900 text-center mb-2">Planes simples</h1>
        <p className="text-gray-500 text-center mb-12">Empieza gratis, actualiza cuando lo necesites</p>

        <div className="grid grid-cols-2 gap-6">
          {/* Free */}
          <div className="bg-white rounded-xl border border-gray-200 p-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">Gratis</h2>
            <p className="text-3xl font-bold text-gray-900 mb-1">$0</p>
            <p className="text-sm text-gray-500 mb-6">para siempre</p>
            <ul className="space-y-2 text-sm text-gray-600 mb-8">
              <li>✓ 5 facturas por mes</li>
              <li>✓ Extracción con IA</li>
              <li>✓ Export CSV y JSON</li>
            </ul>
            <Link
              href="/register"
              className="block text-center w-full border border-gray-300 text-gray-700 py-2 px-4 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              Comenzar gratis
            </Link>
          </div>

          {/* Pro */}
          <div className="bg-blue-600 rounded-xl p-8 text-white">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-lg font-semibold">Pro</h2>
              <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">Recomendado</span>
            </div>
            <p className="text-3xl font-bold mb-1">$49</p>
            <p className="text-sm text-blue-200 mb-6">USD / mes</p>
            <ul className="space-y-2 text-sm text-blue-100 mb-8">
              <li>✓ Facturas ilimitadas</li>
              <li>✓ Extracción con IA</li>
              <li>✓ Export CSV y JSON</li>
              <li>✓ Soporte prioritario</li>
            </ul>
            <button
              onClick={handleUpgrade}
              disabled={loading}
              className="w-full bg-white text-blue-600 py-2 px-4 rounded-lg text-sm font-medium hover:bg-blue-50 transition-colors disabled:opacity-50"
            >
              {loading ? "Redirigiendo..." : "Actualizar a Pro"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
