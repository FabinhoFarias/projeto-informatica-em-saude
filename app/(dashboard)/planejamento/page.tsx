import { CyclePlanning } from "@/components/planejamento/cycle-planning";
import { apiServices } from "@/app/api/services";

export const instant = false;

export default async function PlanejamentoPage() {
  const cycles = await apiServices.cycles();
  const territories = await apiServices.territories();
  const configuration = (await apiServices.municipalConfiguration()) as {
    municipio: string;
    activityCatalog?: string[];
  };
  const cycleId = Array.isArray(cycles)
    ? String(
        (
          cycles.find(
            (cycle) => (cycle as { status?: string }).status === "ATIVO",
          ) as { id?: string } | undefined
        )?.id ?? "",
      )
    : "";
  const actions = cycleId ? await apiServices.cycleActions(cycleId) : [];
  return (
    <CyclePlanning
      apiData={{
        cycles,
        territories,
        actions,
        municipality: configuration.municipio,
        activityCatalog: configuration.activityCatalog,
      }}
    />
  );
}
