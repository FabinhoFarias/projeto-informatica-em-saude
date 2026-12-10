export type UserRole =
  | "ADMIN"
  | "GESTOR"
  | "EPIDEMIOLOGISTA"
  | "AGENTE_CAMPO"
  | "LABORATORISTA"
  | "DIGITADOR"
  | "PROFISSIONAL_APS";

export type OperationalFunction =
  | "CAMPO"
  | "DIGITACAO"
  | "LABORATORIO"
  | "LARVICIDA"
  | "PONTO_ESTRATEGICO";

export interface UserAccountRecord {
  id: string;
  name: string;
  email: string;
  cpf: string;
  role: UserRole;
  territory: string;
  municipality: string;
  mfa: boolean;
  status: "Ativo" | "Inativo";
  lastAccess: string;
  lastSync?: string;
  avatarUrl?: string;
  operationalFunctions?: OperationalFunction[];
}
