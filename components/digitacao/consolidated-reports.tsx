"use client";

import { useState } from "react";
import { MetricCard, Panel } from "@/components/plataforma/dashboard-ui";

export type ConsolidationPeriod =
  | "SEMANA"
  | "MES"
  | "CICLO"
  | "SEMANA_EPIDEMIOLOGICA";

type ReportData = {
  visitas?: number;
  concluidas?: number;
  recusas?: number;
  fechados?: number;
  retornos?: number;
  cobertura?: number;
  dias?: Array<{
    data: string;
    visitas: number;
    concluidas?: number;
    recusas?: number;
    fechados?: number;
  }>;
  totals?: {
    properties?: number;
    inspectedDeposits?: number;
    samples?: number;
    treated?: number;
  };
  generatedAt?: string;
  generationId?: string;
  templateVersion?: string;
  parameters?: Record<string, unknown>;
};

const references: Record<ConsolidationPeriod, string> = {
  SEMANA: "2026-W47",
  MES: "2026-11",
  CICLO: "6/2026",
  SEMANA_EPIDEMIOLOGICA: "2026-SE47",
};

const fieldClass =
  "mt-1 min-h-11 w-full border border-slate-300 bg-white px-3 text-sm text-slate-900";

export function ConsolidatedReports({
  initialReport,
  initialUnavailable = false,
  aces,
  onGenerate,
}: {
  initialReport?: unknown;
  initialUnavailable?: boolean;
  aces: unknown[];
  onGenerate: (
    period: ConsolidationPeriod,
    reference: string,
    aceId: string,
  ) => Promise<unknown>;
}) {
  const [period, setPeriod] = useState<ConsolidationPeriod>("SEMANA");
  const [reference, setReference] = useState(references.SEMANA);
  const [aceId, setAceId] = useState("");
  const [report, setReport] = useState<ReportData>(
    normalizeReport(initialReport),
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    initialUnavailable
      ? "Não foi possível carregar o relatório agora. Você pode tentar novamente usando o botão abaixo."
      : "",
  );

  const changePeriod = (next: ConsolidationPeriod) => {
    setPeriod(next);
    setReference(references[next]);
  };

  const generate = async () => {
    setLoading(true);
    setError("");
    try {
      setReport(normalizeReport(await onGenerate(period, reference, aceId)));
    } catch {
      setReport({});
      setError(
        "Não foi possível consultar este relatório agora. Confira o período e tente novamente em instantes.",
      );
    } finally {
      setLoading(false);
    }
  };

  const totals = report.totals ?? {};
  const number = (value: number | undefined) =>
    value === undefined ? "—" : value.toLocaleString("pt-BR");

  return (
    <Panel
      title="Consolidados por período"
      description="Os indicadores e a rastreabilidade são retornados pela API a partir dos registros mockados."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-xs font-semibold text-slate-700">
          Tipo de período
          <select
            value={period}
            onChange={(event) =>
              changePeriod(event.target.value as ConsolidationPeriod)
            }
            className={fieldClass}
          >
            <option value="SEMANA">Semana</option>
            <option value="MES">Mês</option>
            <option value="CICLO">Ciclo bimestral</option>
            <option value="SEMANA_EPIDEMIOLOGICA">Semana epidemiológica</option>
          </select>
        </label>
        <label className="text-xs font-semibold text-slate-700">
          Referência
          <input
            value={reference}
            onChange={(event) => setReference(event.target.value)}
            className={fieldClass}
            aria-describedby="report-reference-help"
          />
          <span id="report-reference-help" className="mt-1 block font-normal">
            Semana: AAAA-Wnn · mês: AAAA-MM · ciclo: número/ano · SE: AAAA-SEnn
          </span>
        </label>
        <label className="text-xs font-semibold text-slate-700">
          ACE responsável
          <select
            value={aceId}
            onChange={(event) => setAceId(event.target.value)}
            className={fieldClass}
          >
            <option value="">Todos os ACEs</option>
            {aces.map((value) => {
              const ace =
                typeof value === "object" && value !== null
                  ? (value as { id?: string; nome?: string; name?: string })
                  : {};
              return ace.id ? (
                <option key={ace.id} value={ace.id}>
                  {ace.nome ?? ace.name ?? ace.id}
                </option>
              ) : null;
            })}
          </select>
        </label>
        <div className="flex items-end">
          <button
            type="button"
            disabled={loading}
            onClick={generate}
            className="min-h-11 w-full bg-vigia-green px-4 text-sm font-semibold text-white hover:brightness-90 disabled:opacity-60"
          >
            {loading ? "Consultando API…" : "Gerar consolidado"}
          </button>
        </div>
      </div>
      {error && (
        <p
          role="alert"
          className="mt-3 border border-red-300 bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard
          label="Visitas"
          value={number(report.visitas)}
          detail={`${number(report.concluidas)} concluídas`}
        />
        <MetricCard
          label="Imóveis com registro"
          value={number(totals.properties ?? report.visitas)}
          detail={`${number(report.recusas)} recusas · ${number(report.fechados)} fechados`}
        />
        <MetricCard
          label="Depósitos inspecionados"
          value={number(totals.inspectedDeposits)}
          detail="Somatório da ficha de visita"
        />
        <MetricCard
          label="Tubitos coletados"
          value={number(totals.samples)}
          detail={`${number(report.retornos)} retorno(s) registrados`}
        />
        <MetricCard
          label="Imóveis tratados"
          value={number(totals.treated)}
          detail={
            report.cobertura === undefined
              ? "No período consultado"
              : `${report.cobertura}% de cobertura`
          }
        />
      </div>
      {report.visitas === 0 && (
        <p className="mt-4 border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
          Não encontramos visitas para esse período. Escolha outra data ou
          referência e consulte novamente.
        </p>
      )}
      {report.dias && report.dias.length > 0 && (
        <div className="mt-5 overflow-x-auto border border-slate-200">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="bg-slate-100 text-xs uppercase text-slate-600">
              <tr>
                <th className="p-3">Data</th>
                <th className="p-3">Visitas</th>
                <th className="p-3">Concluídas</th>
                <th className="p-3">Recusas</th>
                <th className="p-3">Imóveis fechados</th>
              </tr>
            </thead>
            <tbody>
              {report.dias.map((day) => (
                <tr key={day.data} className="border-t border-slate-200">
                  <td className="p-3">{formatDate(day.data)}</td>
                  <td className="p-3">{number(day.visitas)}</td>
                  <td className="p-3">{number(day.concluidas)}</td>
                  <td className="p-3">{number(day.recusas)}</td>
                  <td className="p-3">{number(day.fechados)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <DocumentMetadata report={report} period={period} reference={reference} />
    </Panel>
  );
}

function normalizeReport(value: unknown): ReportData {
  if (typeof value !== "object" || value === null) return {};
  const candidate = "data" in value ? value.data : value;
  return typeof candidate === "object" && candidate !== null
    ? (candidate as ReportData)
    : {};
}

function formatDate(value: string) {
  const [year, month, day] = value.split("-");
  return year && month && day ? `${day}/${month}/${year}` : value;
}

function DocumentMetadata({
  report,
  period,
  reference,
}: {
  report: ReportData;
  period: ConsolidationPeriod;
  reference: string;
}) {
  return (
    <section className="mt-5 border border-slate-300 bg-slate-50 p-4">
      <h3 className="text-sm font-bold text-slate-950">
        Rastreabilidade da geração
      </h3>
      <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
        <Metadata
          label="Identificador"
          value={report.generationId ?? "Aguardando geração"}
        />
        <Metadata
          label="Template"
          value={report.templateVersion ?? "Aguardando geração"}
        />
        <Metadata
          label="Gerado em"
          value={
            report.generatedAt
              ? new Date(report.generatedAt).toLocaleString("pt-BR", {
                  timeZone: "America/Recife",
                })
              : "Aguardando geração"
          }
        />
        <Metadata
          label="Parâmetros consultados"
          value={
            report.parameters
              ? JSON.stringify(report.parameters)
              : `${period} · ${reference}`
          }
        />
      </dl>
    </section>
  );
}

function Metadata({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </dt>
      <dd className="mt-1 break-words font-medium text-slate-900">{value}</dd>
    </div>
  );
}
