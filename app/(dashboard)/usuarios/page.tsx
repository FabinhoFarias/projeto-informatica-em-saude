import { UsersDashboard } from "@/components/identidade/users-dashboard";
import { apiServerFetch } from "@/app/api/client";
import type { UserAccount } from "@/app/api/contracts";

export const instant = false;

type ApiUser = Omit<UserAccount, "status" | "role" | "operationalFunctions"> & {
  status: string;
  role: string;
  operationalFunctions?: string[];
};

export default async function UsersPage() {
  const users = await apiServerFetch<ApiUser[]>("/v1/usuarios");
  const territories =
    await apiServerFetch<Array<{ name?: string; nome?: string }>>(
      "/v1/territorios",
    );
  const configuration = await apiServerFetch<{
    municipio: string;
    state: string;
    secretariats?: Array<{ name: string }>;
    units?: Array<{ name: string }>;
  }>("/v1/configuracao-municipal");
  const normalized = users.map((user) => ({
    ...user,
    status: user.status === "ATIVO" ? "Ativo" : "Inativo",
  })) as UserAccount[];
  return (
    <UsersDashboard
      initialUsers={normalized}
      municipalityName={configuration.municipio}
      municipalityState={configuration.state}
      territoryNames={[
        ...territories.map((item) => item.name ?? item.nome ?? ""),
        ...(configuration.secretariats ?? []).map((item) => item.name),
        ...(configuration.units ?? []).map((item) => item.name),
      ].filter(Boolean)}
    />
  );
}
