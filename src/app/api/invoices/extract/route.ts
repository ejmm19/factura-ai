import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Anthropic from "@anthropic-ai/sdk";
import { PLANS } from "@/lib/stripe";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const EXTRACT_PROMPT = `Eres un extractor de datos de facturas. Analiza esta imagen y extrae los siguientes campos en JSON.
Devuelve SOLO el JSON, sin markdown ni texto adicional.

{
  "issuer": "nombre del emisor/empresa",
  "taxId": "RFC (México) o RUC (Perú/Ecuador) del emisor",
  "date": "fecha en formato YYYY-MM-DD",
  "total": número,
  "tax": número (IVA/IGV, 0 si no aplica),
  "subtotal": número (total sin impuestos),
  "currency": "código ISO 4217 (MXN, PEN, USD, etc.)",
  "concept": "descripción del concepto o servicio principal",
  "invoiceNumber": "número o folio de la factura"
}

Si no puedes extraer un campo, usa null. Montos deben ser números, no strings.`;

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return NextResponse.json({ error: "Archivo requerido" }, { status: 400 });
  }

  // Plan gating: free tier = 5 invoices/month
  const subscription = await prisma.subscription.findUnique({ where: { userId: session.user.id } });
  const isPro = subscription?.status === "ACTIVE";
  if (!isPro) {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const monthCount = await prisma.invoice.count({
      where: { userId: session.user.id, createdAt: { gte: startOfMonth } },
    });
    if (monthCount >= PLANS.FREE.invoicesPerMonth) {
      return NextResponse.json(
        { error: "Has alcanzado el límite de 5 facturas/mes del plan gratuito. Actualiza a Pro para continuar.", limitReached: true },
        { status: 403 }
      );
    }
  }

  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
  if (!allowedTypes.includes(file.type)) {
    return NextResponse.json(
      { error: "Tipo de archivo no soportado. Use JPG, PNG o PDF." },
      { status: 400 }
    );
  }

  if (file.size > 20 * 1024 * 1024) {
    return NextResponse.json({ error: "Archivo demasiado grande (máx 20MB)" }, { status: 400 });
  }

  const isPdf = file.type === "application/pdf";
  const fileType = isPdf ? "pdf" : file.type.split("/")[1];

  const invoice = await prisma.invoice.create({
    data: {
      userId: session.user.id,
      fileName: file.name,
      fileUrl: "",
      fileType,
      status: "PROCESSING",
    },
  });

  try {
    const bytes = await file.arrayBuffer();
    const base64 = Buffer.from(bytes).toString("base64");

    type ContentBlock =
      | Anthropic.ImageBlockParam
      | { type: "document"; source: { type: "base64"; media_type: "application/pdf"; data: string } }
      | Anthropic.TextBlockParam;

    const fileBlock: ContentBlock = isPdf
      ? {
          type: "document",
          source: { type: "base64", media_type: "application/pdf", data: base64 },
        }
      : {
          type: "image",
          source: {
            type: "base64",
            media_type: file.type as "image/jpeg" | "image/png" | "image/webp",
            data: base64,
          },
        };

    const message = await anthropic.messages.create({
      model: "claude-opus-4-6",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: [fileBlock as Anthropic.ContentBlockParam, { type: "text", text: EXTRACT_PROMPT }],
        },
      ],
    });

    const rawText = message.content[0].type === "text" ? message.content[0].text : "{}";

    // Strip markdown code fences if present
    const jsonText = rawText.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "").trim();
    const extracted = JSON.parse(jsonText);

    const updated = await prisma.invoice.update({
      where: { id: invoice.id },
      data: {
        status: "DONE",
        issuer: extracted.issuer ?? null,
        taxId: extracted.taxId ?? null,
        date: extracted.date ? new Date(extracted.date) : null,
        total: extracted.total != null ? String(extracted.total) : null,
        tax: extracted.tax != null ? String(extracted.tax) : null,
        subtotal: extracted.subtotal != null ? String(extracted.subtotal) : null,
        currency: extracted.currency ?? "MXN",
        concept: extracted.concept ?? null,
        rawData: extracted,
      },
    });

    return NextResponse.json({ ok: true, invoice: updated });
  } catch (err) {
    await prisma.invoice.update({
      where: { id: invoice.id },
      data: { status: "FAILED" },
    });

    console.error("Invoice extraction error:", err);
    return NextResponse.json({ error: "Error al procesar la factura" }, { status: 500 });
  }
}
