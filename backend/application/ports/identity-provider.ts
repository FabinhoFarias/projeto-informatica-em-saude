export type IdentityClientType = "WEB" | "MOBILE" | "INTEGRATION";

export interface IdentityPrincipal {
  id: string;
  email: string;
  role: string;
  municipalityId: string;
  secretariaIds: string[];
  unidadeIds: string[];
  clientType: IdentityClientType;
  scopes: string[];
  clientId?: string;
  tokenId?: string;
}

export interface IssuedIdentitySession {
  principal: IdentityPrincipal;
  accessToken: string;
  tokenType: "Bearer";
  expiresIn: number;
}

export interface DemoUserCredentials {
  email: string;
  password: string;
  role: string;
  clientType: "WEB" | "MOBILE";
}

export interface IntegrationClientCredentials {
  clientId: string;
  clientSecret: string;
}

/** Port consumed by HTTP controllers. Implementations may use mocks, OIDC or another IdP. */
export interface IdentityProvider {
  authenticateDemoUser(
    credentials: DemoUserCredentials,
  ): Promise<IssuedIdentitySession | null>;
  switchDemoUserRole(
    principal: IdentityPrincipal,
    role: string,
  ): Promise<IssuedIdentitySession | null>;
  authenticateIntegrationClient(
    credentials: IntegrationClientCredentials,
  ): Promise<IssuedIdentitySession | null>;
  verifyAccessToken(token: string): Promise<IdentityPrincipal | null>;
  revokeAccessToken(token: string): Promise<boolean>;
}
