import { NextResponse } from "next/server";

import { lookupImprintIdProduct } from "@/lib/imprintid/lookup";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? searchParams.get("sku") ?? searchParams.get("url");

  if (!query?.trim()) {
    return NextResponse.json({ error: "Provide q, sku, or url query parameter." }, { status: 400 });
  }

  const result = await lookupImprintIdProduct(query);
  if (!result) {
    return NextResponse.json(
      {
        error: "Product not found. Use an ImprintID SKU or product URL, then edit fields manually if needed."
      },
      { status: 404 }
    );
  }

  return NextResponse.json(result);
}
