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
  const [forms, daily, weekly, cycle, properties] = await Promise.all([
    apiServices.manualForms(),
    apiServices.dailyReport(),
    apiServices.weeklyReport(),
    apiServices.cycleReport(),
    apiServices.properties("?limit=200"),
  ]);
  return (
    <DigitizationWorkspace
      apiData={{ forms, daily, weekly, cycle, properties }}
      reportAction={generateConsolidatedReport}
      initialReport={unwrapData(weekly)}
    />
  );
}
