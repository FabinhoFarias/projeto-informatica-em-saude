import Link from "next/link";
import { ArrowLeft, CalendarDays, MapPin, UserRound } from "lucide-react";
import type { SanitationPointDTO } from "@/app/api/contracts";
import { PageHeading, Panel } from "@/components/plataforma/dashboard-ui";

const possibleAggravations = [
  "Água parada",
  "Recipiente sem vedação",
  "Pneus expostos",
  "Resíduos acumulados",
  "Terreno sem manutenção",
  "Canaleta obstruída",
  "Esgoto a céu aberto",
  "Outro risco ambiental",
];

const statusLabel: Record<string, string> = {
  ABERTO: "Aberto",
  EM_TRATATIVA: "Em tratativa",
  RESOLVIDO: "Resolvido",
};

function formatDate(value?: string) {
  if (!value) return "Não informado";
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("pt-BR");
}

export function SanitationPointDetail({
  point,
}: {
  point: SanitationPointDTO;
}) {
  const selectedAggravations = new Set(point.agravos ?? []);
  const status = point.status ?? "ABERTO";
  const history = point.historico ?? [];

  return (
    <div>
      <Link
        href="/saneamento"
        className="mb-4 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-emerald-800 hover:text-emerald-950"
      >
        <ArrowLeft aria-hidden="true" size={18} />
        Voltar aos pontos ambientais
      </Link>
      <PageHeading
        eyebrow="Vigilância ambiental · ficha do ponto"
        title={point.tipo ?? "Ponto ambiental"}
        description="Consulte o local, os agravos identificados e o acompanhamento deste ponto estratégico."
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)]">
        <Panel
          title="Agravos identificados"
          description="Registro demonstrativo da vistoria deste ponto."
        >
          <div className="grid gap-2 sm:grid-cols-2">
            {possibleAggravations.map((aggravation) => {
              const checked = selectedAggravations.has(aggravation);
              return (
                <div
                  key={aggravation}
                  className={`flex min-h-12 items-center gap-3 rounded-md border px-3 text-sm ${checked ? "border-amber-300 bg-amber-50 text-amber-950" : "border-slate-200 bg-white text-slate-500"}`}
                >
                  <span
                    aria-hidden="true"
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border text-xs font-bold ${checked ? "border-amber-700 bg-amber-700 text-white" : "border-slate-300 bg-white"}`}
                  >
                    {checked ? "✓" : ""}
                  </span>
                  <span>{aggravation}</span>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Os itens destacados são os agravos registrados para este ponto.
          </p>
          <div className="mt-5 rounded-md border border-slate-200 bg-slate-50 p-4">
            <h2 className="text-sm font-semibold text-slate-800">
              Observações da vistoria
            </h2>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
              {point.observacoes ?? "Nenhuma observação registrada."}
            </p>
          </div>
        </Panel>

        <Panel title="Identificação do ponto">
          <dl className="grid gap-4 text-sm">
            <div className="flex items-start gap-3">
              <MapPin
                className="mt-0.5 shrink-0 text-slate-500"
                size={18}
                aria-hidden="true"
              />
              <div>
                <dt className="text-xs font-medium text-slate-500">Local</dt>
                <dd className="mt-1 font-semibold text-slate-900">
                  {point.endereco ?? "Endereço não informado"}
                </dd>
                <dd className="text-slate-600">
                  {point.bairro ?? "Território não informado"}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <UserRound
                className="mt-0.5 shrink-0 text-slate-500"
                size={18}
                aria-hidden="true"
              />
              <div>
                <dt className="text-xs font-medium text-slate-500">
                  Responsável
                </dt>
                <dd className="mt-1 font-semibold text-slate-900">
                  {point.responsavel ?? "Não definido"}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CalendarDays
                className="mt-0.5 shrink-0 text-slate-500"
                size={18}
                aria-hidden="true"
              />
              <div>
                <dt className="text-xs font-medium text-slate-500">Prazo</dt>
                <dd className="mt-1 font-semibold text-slate-900">
                  {formatDate(point.prazo)}
                </dd>
              </div>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Situação</dt>
              <dd className="mt-1">
                <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                  {statusLabel[status] ?? status}
                </span>
              </dd>
            </div>
          </dl>
        </Panel>

        <Panel title="Histórico do ponto" className="xl:col-span-2">
          {history.length === 0 ? (
            <p className="text-sm text-slate-600">
              Ainda não há atualizações registradas neste ponto.
            </p>
          ) : (
            <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {history.map((item, index) => (
                <li
                  key={`${item.em ?? "evento"}-${index}`}
                  className="rounded-md border border-slate-200 bg-white p-3"
                >
                  <p className="text-sm font-semibold text-slate-900">
                    {statusLabel[item.status ?? ""] ??
                      item.status ??
                      "Atualização"}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.em
                      ? new Date(item.em).toLocaleString("pt-BR")
                      : "Data não informada"}
                    {item.por ? ` · ${item.por}` : ""}
                  </p>
                  {item.observacao && (
                    <p className="mt-2 text-sm text-slate-600">
                      {item.observacao}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          )}
        </Panel>
      </div>
    </div>
  );
}
