import { NextResponse } from "next/server";
import { apiServerFetch } from "@/app/api/client";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const filters = new URLSearchParams();
  for (const key of ["data", "aceId", "cicloId"] as const) {
    const value = query.get(key);
    if (value) filters.set(key, value);
  }
  const responseData = await apiServerFetch<Record<string, unknown>>(
    `/v1/relatorios/diario${filters.size ? `?${filters.toString()}` : ""}`,
  );
  // Aceita também respostas já envelopadas, caso a API esteja sendo executada
  // por uma versão anterior durante o desenvolvimento.
  const report =
    responseData.data && typeof responseData.data === "object"
      ? (responseData.data as Record<string, unknown>)
      : responseData;
  return NextResponse.json(report, {
    headers: { "Cache-Control": "no-store" },
  });
}
