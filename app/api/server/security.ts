import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import type { IdentityPrincipal } from "../../../backend/application/ports/identity-provider";
import { auditIdentityEvent } from "./request-audit";

export type ApiRole =
  | "ADMIN"
  | "GESTOR"
  | "AGENTE_CAMPO"
  | "LABORATORISTA"
  | "DIGITADOR"
  | "EPIDEMIOLOGISTA"
  | "PROFISSIONAL_APS"
  | "INTEGRATION";

export type AuthenticatedUser = IdentityPrincipal & { role: ApiRole };

type TokenPrincipal = Omit<AuthenticatedUser, "clientType" | "scopes"> &
  Partial<
    Pick<AuthenticatedUser, "clientType" | "scopes" | "clientId" | "tokenId">
  >;

// Somente os tenants explicitamente carregados nos mocks de demonstração
// são oferecidos pelo login de demonstração. A API não limita o tenant a essa
// lista: a identidade autenticada define o escopo municipal.
export const MOCK_MUNICIPALITY_ID = "lagoa-de-itaenga";

export type ApiPermission =
  | "users:read"
  | "users:manage"
  | "territory:read"
  | "territory:manage"
  | "visits:read"
  | "visits:write"
  | "laboratory:read"
  | "laboratory:write"
  | "reports:read"
  | "reports:export"
  | "stock:read"
  | "stock:manage"
  | "planning:read"
  | "planning:manage"
  | "maps:read"
  | "prioritization:read"
  | "diagnosis:read";

export const permissions: Record<ApiRole, ApiPermission[]> = {
  ADMIN: [
    "users:read",
    "users:manage",
    "territory:read",
    "territory:manage",
    "visits:read",
    "visits:write",
    "laboratory:read",
    "laboratory:write",
    "reports:read",
    "reports:export",
    "stock:read",
    "stock:manage",
    "planning:read",
    "planning:manage",
    "maps:read",
    "prioritization:read",
    "diagnosis:read",
  ],
  GESTOR: [
    "users:read",
    "territory:read",
    "territory:manage",
    "visits:read",
    "laboratory:read",
    "reports:read",
    "reports:export",
    "stock:read",
    "stock:manage",
    "planning:read",
    "planning:manage",
    "maps:read",
    "prioritization:read",
    "diagnosis:read",
  ],
  AGENTE_CAMPO: [
    "territory:read",
    "visits:read",
    "visits:write",
    "reports:read",
    "planning:read",
    "maps:read",
  ],
  LABORATORISTA: [
    "territory:read",
    "laboratory:read",
    "laboratory:write",
    "reports:export",
  ],
  DIGITADOR: [
    "territory:read",
    "visits:read",
    "visits:write",
    "reports:read",
    "reports:export",
  ],
  EPIDEMIOLOGISTA: [
    "territory:read",
    "reports:read",
    "reports:export",
    "maps:read",
    "prioritization:read",
    "diagnosis:read",
  ],
  PROFISSIONAL_APS: [
    "territory:read",
    "visits:read",
    "reports:read",
    "diagnosis:read",
  ],
  INTEGRATION: [],
};

export const allApiPermissions = Object.freeze(
  Array.from(new Set(Object.values(permissions).flat())),
);

const configuredSecret = process.env.API_JWT_SECRET;
const isNextProductionBuild =
  process.env.NEXT_PHASE === "phase-production-build";
if (
  process.env.NODE_ENV === "production" &&
  !isNextProductionBuild &&
  (!configuredSecret || configuredSecret.length < 32)
) {
  throw new Error(
    "API_JWT_SECRET deve ter pelo menos 32 caracteres em produção",
  );
}
const secret = configuredSecret ?? crypto.randomBytes(32).toString("hex");

export function signToken(user: TokenPrincipal, expiresInSeconds = 1800) {
  const tokenId = user.tokenId ?? crypto.randomUUID();
  const scopes = user.scopes ?? permissions[user.role];
  const token = jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      clientType: user.clientType ?? "WEB",
      scopes,
      clientId: user.clientId,
      municipalityId: user.municipalityId,
      secretariaIds: user.secretariaIds,
      unidadeIds: user.unidadeIds,
      jti: tokenId,
    },
    secret,
    {
      algorithm: "HS256",
      expiresIn: expiresInSeconds,
      issuer: "vigia-plus-api",
      audience: "vigia-plus-frontends",
    },
  );
  return token;
}

export function permissionsForRole(role: ApiRole): ApiPermission[] {
  return [...permissions[role]];
}

export function hasPermission(role: ApiRole, permission: ApiPermission) {
  return permissions[role]?.includes(permission) ?? false;
}

// Store demonstrativo. Em produção multi-instância, a implementação deve ser
// trocada por um store compartilhado antes de depender de revogação imediata.
const revokedTokens = new Map<string, number>();
let lastRevocationPruneAt = 0;

export function verifyToken(token: string): AuthenticatedUser | null {
  try {
    const payload = jwt.verify(token, secret, {
      algorithms: ["HS256"],
      issuer: "vigia-plus-api",
      audience: "vigia-plus-frontends",
    }) as jwt.JwtPayload;
    if (Date.now() - lastRevocationPruneAt > 60_000) {
      for (const [id, expiration] of revokedTokens) {
        if (expiration <= Date.now()) revokedTokens.delete(id);
      }
      lastRevocationPruneAt = Date.now();
    }
    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.role !== "string" ||
      !Object.hasOwn(permissions, payload.role) ||
      typeof payload.jti !== "string" ||
      revokedTokens.has(payload.jti) ||
      typeof payload.clientType !== "string" ||
      !["WEB", "MOBILE", "INTEGRATION"].includes(payload.clientType) ||
      !Array.isArray(payload.scopes) ||
      !payload.scopes.every(
        (scope: unknown) =>
          typeof scope === "string" &&
          permissionSet.has(scope as ApiPermission),
      ) ||
      typeof payload.municipalityId !== "string" ||
      !payload.municipalityId ||
      !Array.isArray(payload.secretariaIds) ||
      !payload.secretariaIds.every((id) => typeof id === "string") ||
      !Array.isArray(payload.unidadeIds) ||
      !payload.unidadeIds.every((id) => typeof id === "string")
    )
      return null;
    return {
      id: payload.sub,
      email: payload.email,
      role: payload.role as ApiRole,
      clientType: payload.clientType as IdentityPrincipal["clientType"],
      scopes: payload.scopes as ApiPermission[],
      clientId:
        typeof payload.clientId === "string" ? payload.clientId : undefined,
      tokenId: payload.jti,
      municipalityId: payload.municipalityId,
      secretariaIds: payload.secretariaIds as string[],
      unidadeIds: payload.unidadeIds as string[],
    };
  } catch {
    return null;
  }
}

const permissionSet = new Set<ApiPermission>(allApiPermissions);

export function revokeToken(token: string) {
  const user = verifyToken(token);
  if (!user?.tokenId) return false;
  const decoded = jwt.decode(token) as jwt.JwtPayload | null;
  if (!decoded || typeof decoded.exp !== "number") return false;
  revokedTokens.set(user.tokenId, decoded.exp * 1000);
  return true;
}

export function authenticate(
  verifyAccessToken: (
    token: string,
  ) =>
    | Promise<IdentityPrincipal | null>
    | IdentityPrincipal
    | null = verifyToken,
) {
  return async (request: Request, response: Response, next: NextFunction) => {
    const authorization = request.header("authorization");
    if (!authorization?.startsWith("Bearer ")) {
      auditIdentityEvent(request, "api_authentication_denied", {
        outcome: "denied",
        reason: "missing_token",
        httpStatus: 401,
      });
      return response.status(401).json({ error: "Token de acesso ausente" });
    }
    let principal: IdentityPrincipal | null;
    try {
      principal = await verifyAccessToken(authorization.slice(7));
    } catch {
      principal = null;
    }
    if (!principal) {
      auditIdentityEvent(request, "api_authentication_denied", {
        outcome: "denied",
        reason: "invalid_token",
        httpStatus: 401,
      });
      return response
        .status(401)
        .json({ error: "Token inválido, revogado ou expirado" });
    }
    request.user = principal as AuthenticatedUser;
    request.accessToken = authorization.slice(7);
    return next();
  };
}

export function requirePermission(permission: ApiPermission) {
  return (request: Request, response: Response, next: NextFunction) => {
    if (!request.user || !request.user.scopes.includes(permission)) {
      return response.status(403).json({ error: "Permissão insuficiente" });
    }
    return next();
  };
}

declare module "express-serve-static-core" {
  interface Request {
    user?: AuthenticatedUser;
    /** Token bruto somente para encaminhar à porta de revogação; nunca logar. */
    accessToken?: string;
  }
}
