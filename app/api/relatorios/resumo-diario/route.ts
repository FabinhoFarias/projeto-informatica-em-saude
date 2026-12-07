import { NextResponse } from "next/server";
import { apiServerFetch } from "@/app/api/client";

export async function GET(request: Request) {
  const requestedDate = new URL(request.url).searchParams.get("data");
  const query = new URL(request.url).searchParams;
  const aceId = query.get("aceId");
  const cicloId = query.get("cicloId");
  const filters = new URLSearchParams();
  if (requestedDate) filters.set("data", requestedDate);
  if (aceId) filters.set("aceId", aceId);
  if (cicloId) filters.set("cicloId", cicloId);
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
