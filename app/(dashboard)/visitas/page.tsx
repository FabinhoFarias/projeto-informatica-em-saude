import { VisitsWorkspace } from "@/components/visitas/visits-workspace";
import { apiServerFetch } from "@/app/api/client";
import type { SectorPropertyDTO } from "@/app/api/contracts";

export const instant = false;

export default async function VisitsPage() {
  const properties = await apiServerFetch<SectorPropertyDTO[]>("/v1/imoveis");
  return <VisitsWorkspace properties={properties} />;
}
