import { NextResponse } from "next/server";
import { z } from "zod";
import { userRoles } from "@/app/api/contracts";
import { callApi } from "@/app/api/bff-client";

const roleSchema = z.object({ role: z.enum(userRoles) });

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) {
    return NextResponse.json(
      { error: "Origem não autorizada" },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }

  const accessToken = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("vigia_access_token="))
    ?.slice("vigia_access_token=".length);
  if (!accessToken) {
    return NextResponse.json(
      { error: "Sessão ausente ou expirada" },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Requisição inválida" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }
  const parsed = roleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Perfil inválido" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const upstream = await callApi(request, "/v1/auth/switch-role", {
      method: "POST",
      headers: { Authorization: `Bearer ${decodeURIComponent(accessToken)}` },
      body: JSON.stringify(parsed.data),
    });
    const payload = await upstream.json().catch(() => ({}));
    const response = NextResponse.json(payload, {
      status: upstream.status,
      headers: { "Cache-Control": "no-store" },
    });
    const sessionCookie = upstream.headers.get("set-cookie");
    if (sessionCookie) response.headers.append("Set-Cookie", sessionCookie);
    return response;
  } catch {
    return NextResponse.json(
      { error: "API indisponível para trocar o perfil" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
