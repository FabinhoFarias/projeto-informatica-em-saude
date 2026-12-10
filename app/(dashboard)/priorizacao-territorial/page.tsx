import { TerritorialPrioritization } from "@/components/priorizacao/priorizacao-territorial";
import { apiServices } from "@/app/api/services";

export const instant = false;

export default async function TerritorialPrioritizationPage() {
  const [data, properties] = await Promise.all([
    apiServices.prioritization(),
    apiServices.properties(),
  ]);
  return <TerritorialPrioritization apiData={data} properties={properties} />;
}
