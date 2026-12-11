"use client";

import { useMemo, useState } from "react";
import {
  MetricCard,
  PageHeading,
  Panel,
} from "@/components/plataforma/dashboard-ui";
import { RiskBadge } from "@/components/territorios/risk-badge";
import { formatNumber } from "@/app/shared/plataforma/format";

type Territory = {
  id: string;
  name: string;
  city: string;
  risk: "Baixo" | "Médio" | "Alto" | "Crítico";
  population: number;
  vectorFoci: number;
};
type UserRow = { id: string; nome: string; funcao: string; status: string };
type StockRow = {
  id: string;
  nome: string;
  categoria: string;
  saldo: number;
  unidade: string;
};
type SimulationData = {
  territories: Territory[];
  coverage: { atribuidos?: number };
  users: UserRow[];
  stock: StockRow[];
  municipality: { name: string; state: string };
};

const riskWeight = { Baixo: 1, Médio: 1.5, Alto: 2.5, Crítico: 4 } as const;
const emptyTerritories: Territory[] = [];

function distribute(total: number, weights: number[]) {
  if (!weights.length || total <= 0) return weights.map(() => 0);
  const weightSum = weights.reduce((sum, weight) => sum + weight, 0);
  const exact = weights.map((weight) => (total * weight) / weightSum);
  const allocation = exact.map(Math.floor);
  let remainder = total - allocation.reduce((sum, value) => sum + value, 0);
  const remainderOrder = exact
    .map((value, index) => ({ index, fraction: value - allocation[index] }))
    .sort((a, b) => b.fraction - a.fraction);
  for (const item of remainderOrder) {
    if (remainder <= 0) break;
    allocation[item.index] += 1;
    remainder -= 1;
  }
  return allocation;
}

export function SimulationDashboard({ apiData }: { apiData?: unknown }) {
  const data =
    apiData && typeof apiData === "object" ? (apiData as SimulationData) : null;
  const territories = Array.isArray(data?.territories)
    ? data.territories
    : emptyTerritories;
  const users = Array.isArray(data?.users) ? data.users : [];
  const stock = Array.isArray(data?.stock) ? data.stock : [];
  const initialAces = users.filter(
    (user) => user.funcao === "CAMPO" && user.status === "ATIVO",
  ).length;
  const initialLarvicide = stock
    .filter((item) => item.categoria === "LARVICIDA")
    .reduce((sum, item) => sum + Number(item.saldo ?? 0), 0);
  const [aceCount, setAceCount] = useState(initialAces);
  const [larvicide, setLarvicide] = useState(initialLarvicide);

  const orderedTerritories = useMemo(
    () =>
      [...territories].sort((a, b) => {
        const order = { Crítico: 0, Alto: 1, Médio: 2, Baixo: 3 } as const;
        return order[a.risk] - order[b.risk] || b.vectorFoci - a.vectorFoci;
      }),
    [territories],
  );
  const weights = orderedTerritories.map(
    (item) => riskWeight[item.risk] * (1 + item.population / 100000),
  );
  const aceAllocation = distribute(aceCount, weights);
  const larvicideAllocation = distribute(larvicide, weights);

  if (!data)
    return (
      <p role="status" className="text-sm text-slate-600">
        A API não retornou dados para a simulação operacional.
      </p>
    );

  return (
    <div>
      <PageHeading
        eyebrow={`Planejamento operacional · ${data.municipality.name}, ${data.municipality.state}`}
        title="Cenário de distribuição operacional"
        description="Simule a distribuição dos ACEs e do estoque de larvicida entre territórios usando os registros municipais retornados pela API. Esta tela não projeta casos de dengue."
        action={
          <button
            type="button"
            onClick={() => {
              setAceCount(initialAces);
              setLarvicide(initialLarvicide);
            }}
            className="min-h-10 border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Restaurar valores da API
          </button>
        }
      />
      <section className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Territórios disponíveis"
          value={String(territories.length)}
          detail="Resposta do endpoint de territórios"
        />
        <MetricCard
          label="Imóveis atribuídos"
          value={formatNumber(Number(data.coverage?.atribuidos ?? 0))}
          detail="Cobertura municipal atual recebida da API"
        />
        <MetricCard
          label="ACEs ativos"
          value={String(initialAces)}
          detail="Usuários de campo ativos na API"
        />
        <MetricCard
          label="Larvicida em estoque"
          value={`${formatNumber(initialLarvicide)} un.`}
          detail="Saldo agregado dos produtos da API"
        />
      </section>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <Panel
          title="Parâmetros do cenário"
          description="Os valores iniciais vêm da API; os controles abaixo alteram somente a simulação local da tela."
        >
          <div className="space-y-6">
            <label
              htmlFor="scenario-aces"
              className="block text-sm font-medium text-slate-700"
            >
              ACEs alocados: <strong>{aceCount}</strong>
              <input
                id="scenario-aces"
                type="range"
                min="0"
                max={Math.max(20, initialAces * 2)}
                value={aceCount}
                onChange={(event) => setAceCount(Number(event.target.value))}
                className="mt-3 h-2 w-full accent-blue-700"
              />
            </label>
            <label
              htmlFor="scenario-larvicide"
              className="block text-sm font-medium text-slate-700"
            >
              Larvicida a distribuir:{" "}
              <strong>{formatNumber(larvicide)} unidades</strong>
              <input
                id="scenario-larvicide"
                type="range"
                min="0"
                max={Math.max(100, initialLarvicide * 2)}
                value={larvicide}
                onChange={(event) => setLarvicide(Number(event.target.value))}
                className="mt-3 h-2 w-full accent-blue-700"
              />
            </label>
          </div>
          <p className="mt-6 border-l-2 border-blue-700 bg-blue-50 px-4 py-3 text-xs leading-5 text-blue-900">
            A alocação é uma ferramenta de planejamento matemático baseada em
            criticidade e população cadastradas. Ela não representa uma
            recomendação clínica nem uma previsão epidemiológica.
          </p>
        </Panel>
        <Panel
          title="Distribuição por território"
          description="A proporção considera população e nível de risco retornados pela API; o total distribuído corresponde ao valor do cenário."
        >
          {orderedTerritories.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                    <th className="py-3 pr-4">Território</th>
                    <th className="py-3 pr-4">Risco</th>
                    <th className="py-3 pr-4">População</th>
                    <th className="py-3 pr-4">ACEs</th>
                    <th className="py-3">Larvicida</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orderedTerritories.map((territory, index) => (
                    <tr key={territory.id} className="hover:bg-slate-50">
                      <td className="py-3.5 pr-4 font-semibold text-slate-900">
                        {territory.name}
                        <span className="mt-0.5 block text-xs font-normal text-slate-500">
                          {territory.city}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4">
                        <RiskBadge risk={territory.risk} />
                      </td>
                      <td className="py-3.5 pr-4 text-slate-700">
                        {formatNumber(territory.population)}
                      </td>
                      <td className="py-3.5 pr-4 text-slate-700">
                        {aceAllocation[index]}
                      </td>
                      <td className="py-3.5 text-slate-700">
                        {formatNumber(larvicideAllocation[index])}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-600">
              A API não retornou territórios para este perfil.
            </p>
          )}
        </Panel>
      </div>
    </div>
  );
}
