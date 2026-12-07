import { NextResponse } from "next/server";
import { apiServerFetch } from "@/app/api/client";

export async function GET(request: Request) {
  const source = new URL(request.url).searchParams;
  const query = new URLSearchParams();
  for (const key of ["semana", "dataInicio", "dataFim", "cicloId", "aceId"]) {
    const value = source.get(key);
    if (value) query.set(key, value);
  }
  const response = await apiServerFetch<Record<string, unknown>>(
    `/v1/relatorios/semanal${query.size ? `?${query.toString()}` : ""}`,
  );
  const report =
    response.data && typeof response.data === "object"
      ? (response.data as Record<string, unknown>)
      : response;
  return NextResponse.json(report, {
    headers: { "Cache-Control": "no-store" },
  });
}
