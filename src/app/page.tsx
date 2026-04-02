import { WaitlistForm } from "@/components/waitlist-form";

const features = [
  {
    icon: "📄",
    title: "Sube PDF, JPG o PNG",
    description:
      "Acepta cualquier formato de factura o recibo que uses con tus proveedores.",
  },
  {
    icon: "🤖",
    title: "Extracción con IA",
    description:
      "Claude Vision analiza el documento y extrae emisor, RFC/RUC, montos, IVA, fecha y más.",
  },
  {
    icon: "✏️",
    title: "Revisa y corrige",
    description:
      "Edita los campos extraídos antes de guardar. Tú siempre tienes el control.",
  },
  {
    icon: "📊",
    title: "Exporta tu historial",
    description:
      "Descarga tus facturas procesadas en CSV o JSON para llevarlas a tu ERP o contabilidad.",
  },
];

const plans = [
  {
    name: "Gratis",
    price: "$0",
    period: "/ mes",
    description: "Para probar sin compromiso",
    features: [
      "5 facturas por mes",
      "PDF, JPG y PNG",
      "Exportar CSV",
      "Soporte por email",
    ],
    cta: "Empezar gratis",
    highlight: false,
  },
  {
    name: "Pro",
    price: "$29",
    period: "USD / mes",
    description: "Para equipos en crecimiento",
    features: [
      "100 facturas por mes",
      "Todos los formatos",
      "Exportar CSV y JSON",
      "API access",
      "Soporte prioritario",
    ],
    cta: "Empezar Pro",
    highlight: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "Para grandes volúmenes",
    features: [
      "Facturas ilimitadas",
      "Integración personalizada",
      "SLA garantizado",
      "Onboarding dedicado",
      "Facturación en MXN / USD",
    ],
    cta: "Contactar ventas",
    highlight: false,
  },
];

const faqs = [
  {
    q: "¿Qué tipos de documentos puedo subir?",
    a: "Aceptamos PDF, JPG y PNG. El documento debe ser legible; imágenes muy borrosas o rotadas pueden reducir la precisión de la extracción.",
  },
  {
    q: "¿Qué datos extrae FacturaAI?",
    a: "Emisor, RFC o RUC, número de factura, fecha, subtotal, IVA, monto total, moneda y concepto.",
  },
  {
    q: "¿Es seguro subir mis facturas?",
    a: "Sí. Toda la información se transmite con TLS/HTTPS. Los archivos se procesan y los datos quedan vinculados exclusivamente a tu cuenta.",
  },
  {
    q: "¿Funciona para México, Perú, Ecuador y otros países de LatAm?",
    a: "Sí. Extraemos RFC (México), RUC (Perú, Ecuador) y adaptamos los campos según el país detectado en la factura.",
  },
  {
    q: "¿Puedo cancelar en cualquier momento?",
    a: "Por supuesto. No hay contratos de permanencia. Cancela desde tu cuenta y no se realizará ningún cobro adicional.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-gray-900 font-[family-name:var(--font-geist-sans)]">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <span className="text-xl font-bold text-indigo-600">FacturaAI</span>
          <div className="flex items-center gap-6 text-sm font-medium text-gray-600">
            <a href="#como-funciona" className="hover:text-indigo-600 transition-colors hidden sm:block">
              Cómo funciona
            </a>
            <a href="#precios" className="hover:text-indigo-600 transition-colors hidden sm:block">
              Precios
            </a>
            <a href="#faq" className="hover:text-indigo-600 transition-colors hidden sm:block">
              FAQ
            </a>
            <a
              href="/login"
              className="px-4 py-2 rounded-lg border border-indigo-600 text-indigo-600 hover:bg-indigo-50 transition-colors"
            >
              Iniciar sesión
            </a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-indigo-50 via-white to-white py-20 sm:py-32">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <span className="inline-block mb-4 px-3 py-1 bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-full uppercase tracking-wide">
            Próximo lanzamiento · Únete al waitlist
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight text-gray-900 mb-6">
            Extrae datos de tus facturas{" "}
            <span className="text-indigo-600">con IA en segundos</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto mb-10">
            FacturaAI lee tus PDF, JPG y PNG y te devuelve emisor, RFC/RUC, montos e
            IVA listos para exportar. Deja de teclear datos a mano.
          </p>
          <div className="relative flex flex-col items-center gap-6">
            <WaitlistForm />
            <p className="text-xs text-gray-400">Sin tarjeta de crédito. Gratis para siempre en el plan básico.</p>
          </div>
        </div>
      </section>

      {/* Problem / Solution */}
      <section id="como-funciona" className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center mb-20">
            <div>
              <span className="text-sm font-semibold text-red-500 uppercase tracking-wide">El problema</span>
              <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-gray-900 leading-tight">
                Capturar facturas a mano te roba horas cada semana
              </h2>
              <ul className="mt-6 space-y-3 text-gray-600">
                {[
                  "Errores de tipeo que generan inconsistencias contables",
                  "Horas perdidas revisando PDF y abriendo hojas de cálculo",
                  "Difícil escalar cuando el volumen de facturas crece",
                  "Riesgo de perder documentos importantes",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1 text-red-400">✕</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <span className="text-sm font-semibold text-indigo-600 uppercase tracking-wide">La solución</span>
              <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-gray-900 leading-tight">
                FacturaAI lee y extrae por ti, al instante
              </h2>
              <ul className="mt-6 space-y-3 text-gray-600">
                {[
                  "Sube el documento y obtén los datos en menos de 10 segundos",
                  "Revisa y corrige desde una UI limpia antes de guardar",
                  "Exporta CSV/JSON directo a tu ERP o contador",
                  "Historial centralizado, siempre disponible",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1 text-indigo-500">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Feature grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <div
                key={f.title}
                className="p-6 rounded-2xl border border-gray-100 bg-gray-50 hover:shadow-md transition-shadow"
              >
                <div className="text-3xl mb-3">{f.icon}</div>
                <h3 className="font-semibold text-gray-900 mb-1">{f.title}</h3>
                <p className="text-sm text-gray-500">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="precios" className="py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Precios simples y transparentes
          </h2>
          <p className="text-gray-500 mb-12 max-w-xl mx-auto">
            Empieza gratis y escala cuando lo necesites. Sin sorpresas.
          </p>
          <div className="grid md:grid-cols-3 gap-8 items-start">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl p-8 text-left flex flex-col gap-6 ${
                  plan.highlight
                    ? "bg-indigo-600 text-white shadow-xl ring-2 ring-indigo-600 scale-105"
                    : "bg-white border border-gray-200"
                }`}
              >
                <div>
                  <h3 className={`text-xl font-bold ${plan.highlight ? "text-white" : "text-gray-900"}`}>
                    {plan.name}
                  </h3>
                  <p className={`text-sm mt-1 ${plan.highlight ? "text-indigo-200" : "text-gray-400"}`}>
                    {plan.description}
                  </p>
                </div>
                <div className="flex items-end gap-1">
                  <span className={`text-4xl font-extrabold ${plan.highlight ? "text-white" : "text-gray-900"}`}>
                    {plan.price}
                  </span>
                  <span className={`text-sm pb-1 ${plan.highlight ? "text-indigo-200" : "text-gray-400"}`}>
                    {plan.period}
                  </span>
                </div>
                <ul className="space-y-2 flex-1">
                  {plan.features.map((f) => (
                    <li
                      key={f}
                      className={`flex items-center gap-2 text-sm ${plan.highlight ? "text-indigo-100" : "text-gray-600"}`}
                    >
                      <span className={plan.highlight ? "text-indigo-200" : "text-indigo-500"}>✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <a
                  href="#waitlist"
                  className={`block text-center px-6 py-3 rounded-lg font-semibold transition-colors ${
                    plan.highlight
                      ? "bg-white text-indigo-600 hover:bg-indigo-50"
                      : "bg-indigo-600 text-white hover:bg-indigo-700"
                  }`}
                >
                  {plan.cta}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 text-center mb-12">
            Preguntas frecuentes
          </h2>
          <div className="space-y-6">
            {faqs.map(({ q, a }) => (
              <div key={q} className="border-b border-gray-100 pb-6">
                <h3 className="font-semibold text-gray-900 mb-2">{q}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA / Waitlist */}
      <section id="waitlist" className="py-20 bg-indigo-600 text-white text-center">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Sé el primero en probarlo
          </h2>
          <p className="text-indigo-200 mb-8">
            Déjanos tu email y te avisamos cuando abramos acceso. Sin spam.
          </p>
          <div className="relative flex flex-col items-center gap-4">
            <WaitlistForm />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <span className="text-white font-bold text-lg">FacturaAI</span>
          <p>© {new Date().getFullYear()} FacturaAI. Todos los derechos reservados.</p>
          <div className="flex gap-6">
            <a href="/privacy" className="hover:text-white transition-colors">
              Privacidad
            </a>
            <a href="/terms" className="hover:text-white transition-colors">
              Términos
            </a>
            <a href="mailto:hola@facturaai.mx" className="hover:text-white transition-colors">
              Contacto
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
