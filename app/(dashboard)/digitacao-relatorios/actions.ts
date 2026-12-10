"use server";

import { apiServices } from "@/app/api/services";

type Period = "SEMANA" | "MES" | "CICLO" | "SEMANA_EPIDEMIOLOGICA";

function unwrap<T>(response: unknown): T {
  if (
    typeof response === "object" &&
    response !== null &&
    "data" in response &&
    typeof response.data === "object" &&
    response.data !== null
  ) {
    return response.data as T;
  }
  return response as T;
}

function epidemiologicalWeekRange(reference: string) {
  const match = /^(\d{4})-SE(\d{1,2})$/.exec(reference);
  if (!match) throw new Error("Use a referência no formato AAAA-SEnn.");
  const year = Number(match[1]);
  const week = Number(match[2]);
  if (week < 1 || week > 53) throw new Error("Semana epidemiológica inválida.");
  const januaryFourth = new Date(Date.UTC(year, 0, 4));
  const sundayOffset = januaryFourth.getUTCDay();
  const firstSunday = new Date(januaryFourth);
  firstSunday.setUTCDate(januaryFourth.getUTCDate() - sundayOffset);
  const start = new Date(firstSunday);
  start.setUTCDate(firstSunday.getUTCDate() + (week - 1) * 7);
  const end = new Date(start);
  end.setUTCDate(start.getUTCDate() + 6);
  return {
    dataInicio: start.toISOString().slice(0, 10),
    dataFim: end.toISOString().slice(0, 10),
  };
}

export async function generateConsolidatedReport(
  period: Period,
  reference: string,
  aceId = "",
) {
  if (period === "CICLO") {
    const match = /^(\d{1,2})\/(\d{4})$/.exec(reference);
    if (!match) throw new Error("Use a referência no formato ciclo/ano.");
    const cycles = await apiServices.cycles();
    const cycleRows = Array.isArray(cycles)
      ? cycles
      : typeof cycles === "object" && cycles !== null && "data" in cycles
        ? (cycles.data as unknown[])
        : [];
    const cycle = cycleRows.find((item) => {
      if (typeof item !== "object" || item === null || !("id" in item))
        return false;
      return String(item.id).endsWith(`ciclo-${match[2]}-${Number(match[1])}`);
    }) as { id: string } | undefined;
    if (!cycle) throw new Error("Ciclo não encontrado para esta prefeitura.");
    const query = new URLSearchParams({ cicloId: cycle.id });
    if (aceId) query.set("aceId", aceId);
    return unwrap(await apiServices.cycleReport(`?${query.toString()}`));
  }

  const query = new URLSearchParams();
  if (aceId) query.set("aceId", aceId);
  if (period === "SEMANA") {
    if (!/^\d{4}-W(?:0[1-9]|[1-4]\d|5[0-3])$/.test(reference))
      throw new Error("Use a referência no formato AAAA-Wnn.");
    query.set("semana", reference);
  } else if (period === "SEMANA_EPIDEMIOLOGICA") {
    const range = epidemiologicalWeekRange(reference);
    query.set("dataInicio", range.dataInicio);
    query.set("dataFim", range.dataFim);
  } else {
    const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(reference);
    if (!match) throw new Error("Use a referência no formato AAAA-MM.");
    const year = Number(match[1]);
    const month = Number(match[2]);
    query.set("dataInicio", `${match[1]}-${match[2]}-01`);
    query.set(
      "dataFim",
      new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10),
    );
  }
  return unwrap(await apiServices.weeklyReport(`?${query.toString()}`));
}
