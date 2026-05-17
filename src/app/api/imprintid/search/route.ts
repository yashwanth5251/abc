import { NextResponse } from "next/server";

import { listImprintIdCatalog } from "@/lib/imprintid/catalog";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";
  const products = listImprintIdCatalog(query);

  return NextResponse.json({ products });
}
