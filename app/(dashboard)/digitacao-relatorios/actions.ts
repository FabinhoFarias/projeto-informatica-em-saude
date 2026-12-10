"use server";

import { apiServices } from "@/app/api/services";

type Period = "SEMANA" | "MES" | "CICLO" | "SEMANA_EPIDEMIOLOGICA";

/** Encaminha os parâmetros para a API; o cálculo e a seleção ficam no servidor da API. */
export async function generateConsolidatedReport(
  period: Period,
  reference: string,
  aceId = "",
) {
  return apiServices.reportForPeriod(period, reference, aceId);
}
