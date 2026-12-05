import { NextResponse } from "next/server";
import { portalApiUrl } from "@/lib/portal-api";

export async function GET(request: Request) {
  const search = new URL(request.url).searchParams.get("search")?.trim() ?? "";
  const upstream = new URL(portalApiUrl("/global/countries"));
  if (search) upstream.searchParams.set("search", search);
  else upstream.searchParams.set("limit", "10");

  try {
    const response = await fetch(upstream);
    const result = (await response.json().catch(() => null)) as { data?: unknown } | null;
    if (!response.ok || !result) {
      return NextResponse.json({ status: false, data: [] }, { status: 502 });
    }
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ status: false, data: [] }, { status: 502 });
  }
}
