import { IngestionDashboard } from "@/components/ingestao/ingestion-dashboard";
import { apiServices } from "@/app/api/services";

export const instant = false;

export default async function IngestionPage() {
  const data = (await apiServices.ingestion()) as {
    municipalityId: string;
    municipalityName: string;
    sources: string[];
    territories: Array<{ id: string; name: string }>;
    status: string;
  };
  return <IngestionDashboard apiData={data} />;
}
