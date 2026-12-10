import { NextResponse } from "next/server";
import { z } from "zod";
import { mockIdentityProvider } from "@/app/api/server/mock-identity-provider";
import { IdentityProviderUnavailableError } from "@/app/api/server/mock-identity-provider";
import type { IdentityProvider } from "@/backend/application/ports/identity-provider";
import type { LoginAttemptStore } from "@/backend/application/ports/login-attempt-store";
import { auditIdentityEvent } from "@/app/api/server/request-audit";
import {
  loginClientKey,
  memoryLoginAttemptStore,
} from "@/app/api/server/login-rate-limit";

const loginSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(256),
  role: z.enum([
    "ADMIN",
    "GESTOR",
    "AGENTE_CAMPO",
    "LABORATORISTA",
    "DIGITADOR",
    "EPIDEMIOLOGISTA",
    "PROFISSIONAL_APS",
  ]),
});

export function createBffLoginHandler(
  identityProvider: IdentityProvider = mockIdentityProvider,
  loginAttempts: LoginAttemptStore = memoryLoginAttemptStore,
) {
  return async function POST(request: Request) {
    const origin = request.headers.get("origin");
    if (!origin || origin !== new URL(request.url).origin) {
      return NextResponse.json(
        { error: "Origem não autorizada" },
        { status: 403 },
      );
    }

    const clientKey = loginClientKey(request.headers);
    let limit;
    try {
      limit = await loginAttempts.status(clientKey);
    } catch {
      return NextResponse.json(
        { error: "Proteção de autenticação indisponível" },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }
    if (!limit.allowed) {
      auditIdentityEvent(request, "identity_rate_limited", {
        outcome: "limited",
        clientType: "WEB",
        httpStatus: 429,
      });
      return NextResponse.json(
        { error: "Muitas tentativas. Aguarde antes de tentar novamente." },
        {
          status: 429,
          headers: {
            "Retry-After": String(limit.retryAfterSeconds),
            "Cache-Control": "no-store",
          },
        },
      );
    }

    let payload: unknown;
    try {
      payload = await request.json();
    } catch {
      await loginAttempts.recordFailure(clientKey);
      auditIdentityEvent(request, "identity_login_failed", {
        outcome: "denied",
        clientType: "WEB",
        reason: "invalid_request",
        httpStatus: 400,
      });
      return NextResponse.json(
        { error: "Requisição inválida" },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }
    const parsed = loginSchema.safeParse(payload);
    if (!parsed.success) {
      await loginAttempts.recordFailure(clientKey);
      auditIdentityEvent(request, "identity_login_failed", {
        outcome: "denied",
        clientType: "WEB",
        reason: "invalid_request",
      });
      return NextResponse.json(
        { error: "Credenciais inválidas" },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      );
    }

    let session;
    try {
      session = await identityProvider.authenticateDemoUser({
        ...parsed.data,
        clientType: "WEB",
      });
    } catch (error) {
      const unavailable = error instanceof IdentityProviderUnavailableError;
      auditIdentityEvent(request, "identity_login_failed", {
        outcome: "denied",
        clientType: "WEB",
        reason: "provider_unavailable",
        httpStatus: 503,
      });
      return NextResponse.json(
        {
          error: unavailable
            ? error.message
            : "Provedor de identidade indisponível",
        },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }
    if (!session) {
      await loginAttempts.recordFailure(clientKey);
      auditIdentityEvent(request, "identity_login_failed", {
        outcome: "denied",
        clientType: "WEB",
        reason: "invalid_credentials",
      });
      return NextResponse.json(
        { error: "Credenciais inválidas" },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      );
    }

    await loginAttempts.clear(clientKey);
    auditIdentityEvent(request, "identity_login_succeeded", {
      outcome: "success",
      clientType: "WEB",
      municipalityId: session.principal.municipalityId,
      actorId: session.principal.id,
    });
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
  };
}

export const POST = createBffLoginHandler();
