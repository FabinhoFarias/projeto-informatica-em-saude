import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { userRoles } from "@/app/api/contracts";
import {
  IdentityProviderUnavailableError,
  mockIdentityProvider,
} from "@/app/api/server/mock-identity-provider";

const roleSchema = z.object({ role: z.enum(userRoles) });

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) {
    return NextResponse.json(
      { error: "Origem não autorizada" },
      { status: 403, headers: { "Cache-Control": "no-store" } },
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

  const cookieStore = await cookies();
  const currentToken = cookieStore.get("vigia_access_token")?.value;
  if (!currentToken) {
    return NextResponse.json(
      { error: "Sessão ausente ou expirada" },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const principal = await mockIdentityProvider.verifyAccessToken(currentToken);
  if (!principal || principal.clientType !== "WEB") {
    return NextResponse.json(
      { error: "Sessão inválida para troca de perfil" },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const session = await mockIdentityProvider.switchDemoUserRole(
      principal,
      parsed.data.role,
    );
    if (!session) {
      return NextResponse.json(
        { error: "Perfil indisponível para esta sessão" },
        { status: 403, headers: { "Cache-Control": "no-store" } },
      );
    }

    await mockIdentityProvider.revokeAccessToken(currentToken);
    const response = NextResponse.json(
      {
        data: {
          user: {
            id: session.principal.id,
            email: session.principal.email,
            role: session.principal.role,
            municipalityId: session.principal.municipalityId,
          },
          expiresIn: session.expiresIn,
        },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
    response.cookies.set("vigia_access_token", session.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: session.expiresIn,
      path: "/",
    });
    return response;
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof IdentityProviderUnavailableError
            ? error.message
            : "Não foi possível trocar o perfil agora.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
