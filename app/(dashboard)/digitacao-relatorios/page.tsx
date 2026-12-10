import { DigitizationWorkspace } from "@/components/digitacao/digitization-workspace";
import { apiServices } from "@/app/api/services";
import { generateConsolidatedReport } from "./actions";

export const instant = false;

function unwrapData(value: unknown) {
  if (
    typeof value === "object" &&
    value !== null &&
    "data" in value &&
    typeof value.data === "object" &&
    value.data !== null
  )
    return value.data;
  return value;
}

export default async function DigitizationReportsPage() {
  const properties = await apiServices.properties("?limit=200");
  const aces = await apiServices.aces();
  const weekly = await apiServices.weeklyReport("?semana=2026-W47");
  return (
    <DigitizationWorkspace
      apiData={{ properties, aces }}
      reportAction={generateConsolidatedReport}
      initialReport={unwrapData(weekly)}
    />
  );
}
