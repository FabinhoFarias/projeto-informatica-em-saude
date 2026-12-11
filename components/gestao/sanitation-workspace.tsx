import Link from "next/link";
import {
  MetricCard,
  PageHeading,
  Panel,
} from "@/components/plataforma/dashboard-ui";

type SanitationStatus = "ABERTO" | "EM_TRATATIVA" | "RESOLVIDO";

const labels: Record<SanitationStatus, string> = {
  ABERTO: "Aberto",
  EM_TRATATIVA: "Em tratativa",
  RESOLVIDO: "Resolvido",
};

export function SanitationWorkspace({ apiData }: { apiData?: unknown }) {
  const apiPoints = Array.isArray(apiData) ? apiData : [];
  const points = apiPoints.map((item, index) => {
    const row = item as Record<string, unknown>;
    return {
      id: String(row.id ?? `api-${index}`),
      type: String(row.type ?? row.tipo ?? "Ocorrência ambiental"),
      address: String(row.address ?? row.endereco ?? "Endereço não informado"),
      neighborhood: String(row.neighborhood ?? row.bairro ?? ""),
      status: (row.status ?? "ABERTO") as SanitationStatus,
      agravos: Array.isArray(row.agravos) ? row.agravos.map(String) : [],
    };
  });

  return (
    <div>
      <PageHeading
        eyebrow="Vigilância ambiental"
        title="Depósitos públicos e saneamento"
        description="Registre riscos ambientais, responsáveis e prazos para acompanhar a resolução junto aos setores municipais."
      />
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <MetricCard
          label="Ocorrências"
          value={String(points.length)}
          detail="Pontos registrados"
        />
        <MetricCard
          label="Em tratativa"
          value={String(
            points.filter((point) => point.status === "EM_TRATATIVA").length,
          )}
          detail="Com responsável definido"
        />
        <MetricCard
          label="Resolvidas"
          value={String(
            points.filter((point) => point.status === "RESOLVIDO").length,
          )}
          detail="Com retorno registrado"
        />
      </div>
      <Panel
        title="Pontos e problemas ambientais"
        description="Selecione um ponto estratégico para abrir sua ficha de agravos ambientais."
      >
        {points.length === 0 ? (
          <p className="text-sm text-slate-600">
            Nenhum ponto ambiental foi localizado para esta prefeitura.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {points.map((point) => (
              <Link
                key={point.id}
                href={`/saneamento/${encodeURIComponent(point.id)}`}
                className="group block rounded-lg border border-slate-200 bg-white p-4 transition hover:border-emerald-700 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-950 group-hover:text-emerald-900">
                      {point.type}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      {point.address}
                    </p>
                    <p className="text-xs text-slate-500">
                      {point.neighborhood}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 px-2 py-1 text-xs font-bold ${point.status === "RESOLVIDO" ? "bg-emerald-100 text-emerald-900" : point.status === "EM_TRATATIVA" ? "bg-amber-100 text-amber-900" : "bg-red-100 text-red-900"}`}
                  >
                    {labels[point.status]}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {point.agravos.slice(0, 3).map((agravo) => (
                    <span
                      key={agravo}
                      className="rounded-full bg-slate-100 px-2 py-1 text-[11px] text-slate-600"
                    >
                      {agravo}
                    </span>
                  ))}
                  {point.agravos.length > 3 && (
                    <span className="text-[11px] text-slate-500">
                      +{point.agravos.length - 3}
                    </span>
                  )}
                </div>
                <span className="mt-4 block text-xs font-semibold text-emerald-800">
                  Abrir ficha →
                </span>
              </Link>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
