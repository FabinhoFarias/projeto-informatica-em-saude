import { SimulationDashboard } from "@/components/planejamento/simulation-dashboard";
import { apiServices } from "@/app/api/services";

export const instant = false;

export default async function SimulationPage() {
  const territories = await apiServices.territories();
  const coverage = await apiServices.dashboard();
  const users = await apiServices.users();
  const stock = await apiServices.stock();
  const municipality = (await apiServices.municipalConfiguration()) as {
    municipio: string;
    state: string;
  };
  return (
    <SimulationDashboard
      apiData={{
        territories,
        coverage,
        users,
        stock,
        municipality: {
          name: municipality.municipio,
          state: municipality.state,
        },
      }}
    />
  );
}
