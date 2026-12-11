import { DigitizationWorkspace } from "@/components/digitacao/digitization-workspace";
import { apiServices } from "@/app/api/services";
import { generateConsolidatedReport } from "./actions";

export const instant = false;

export default async function DigitizationReportsPage() {
  const properties = await apiServices.properties("?limit=200");
  const aces = await apiServices.aces();
  let weekly: unknown;
  let reportUnavailable = false;
  try {
    weekly = await apiServices.reportForPeriod("SEMANA", "2026-W47");
  } catch {
    reportUnavailable = true;
  }
  return (
    <DigitizationWorkspace
      apiData={{ properties, aces }}
      reportAction={generateConsolidatedReport}
      initialReport={weekly}
      initialReportUnavailable={reportUnavailable}
    />
  );
}
