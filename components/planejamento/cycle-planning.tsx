"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { PageHeading, Panel } from "@/components/plataforma/dashboard-ui";

export function CyclePlanning({ apiData }: { apiData?: unknown }) {
  const data =
    apiData && typeof apiData === "object"
      ? (apiData as {
          cycles?: Array<{
            id: string;
            nome: string;
            status: string;
            inicio?: string;
            fim?: string;
            atividades?: string[];
          }>;
          selectedCycleId?: string;
          year?: number;
          territories?: Array<{ id: string; name?: string; nome?: string }>;
          actions?: Array<{
            id?: string;
            nome?: string;
            name?: string;
            atividade?: string;
            activity?: string;
            territories?: string[];
            territoryIds?: string[];
            bairroId?: string;
          }>;
          activityCatalog?: string[];
          municipality?: string;
        })
      : {};
  const options = Array.isArray(data.activityCatalog)
    ? data.activityCatalog
    : [];
  const apiCycles = Array.isArray(data.cycles) ? data.cycles : [];
  const currentCycle =
    apiCycles.find((cycle) => cycle.id === data.selectedCycleId) ??
    apiCycles.find((cycle) => cycle.status === "ATIVO") ??
    apiCycles[0];
  const year = data.year ?? new Date().getFullYear();
  const cycleIsOpen =
    currentCycle?.status === "ATIVO" || currentCycle?.status === "ABERTO";
  const municipalityName = data.municipality ?? "Prefeitura";
  const mappedTerritories = (data.territories ?? []).map((item) => ({
    id: item.id,
    name: item.name ?? item.nome ?? item.id,
  }));
  const [name, setName] = useState(currentCycle?.nome ?? "");
  const [start, setStart] = useState(currentCycle?.inicio ?? "");
  const [end, setEnd] = useState(currentCycle?.fim ?? "");
  const [activities, setActivities] = useState(currentCycle?.atividades ?? []);
  const [published, setPublished] = useState(currentCycle?.status === "ATIVO");
  const [actionName, setActionName] = useState("");
  const [actionActivity, setActionActivity] = useState(options[0] ?? "");
  const [actionTerritories, setActionTerritories] = useState<string[]>([]);
  const cycleActionRows = data.actions ?? [];
  const initialActions = useMemo(
    () =>
      cycleActionRows.map((action) => ({
        name: action.nome ?? action.name ?? "Ação do ciclo",
        activity:
          action.atividade ?? action.activity ?? "Atividade não informada",
        territories:
          action.territories ??
          action.territoryIds ??
          (action.bairroId ? [action.bairroId] : []),
      })),
    [cycleActionRows],
  );
  const [actions, setActions] = useState(initialActions);

  useEffect(() => {
    setName(currentCycle?.nome ?? "");
    setStart(currentCycle?.inicio ?? "");
    setEnd(currentCycle?.fim ?? "");
    setActivities(currentCycle?.atividades ?? []);
    setPublished(cycleIsOpen);
    setActions(initialActions);
    setActionTerritories([]);
    setActionName("");
  }, [currentCycle, cycleIsOpen, initialActions]);
  const toggle = (activity: string) =>
    setActivities((current) =>
      current.includes(activity)
        ? current.filter((item) => item !== activity)
        : [...current, activity],
    );
  const toggleTerritory = (territory: string) =>
    setActionTerritories((current) =>
      current.includes(territory)
        ? current.filter((item) => item !== territory)
        : [...current, territory],
    );
  const addAction = () => {
    if (!actionName.trim() || actionTerritories.length === 0) return;
    setActions((current) => [
      ...current,
      {
        name: actionName.trim(),
        activity: actionActivity,
        territories: actionTerritories,
      },
    ]);
    setActionName("");
    setActionTerritories([]);
  };
  return (
    <div>
      <PageHeading
        eyebrow={`${municipalityName} · gestão operacional`}
        title="Planejamento por ciclo"
        description="Os seis ciclos bimestrais do ano já ficam disponíveis. Selecione um para consultar o planejamento e as ações registradas."
      />
      <Panel
        title={`Ciclos de ${year}`}
        description="Selecione um ciclo para consultar suas atividades, territórios e ações."
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {apiCycles.map((cycle) => {
            const isOpen =
              cycle.status === "ATIVO" || cycle.status === "ABERTO";
            const isSelected = cycle.id === currentCycle?.id;
            const href = `/planejamento?ano=${year}&ciclo=${encodeURIComponent(cycle.id)}`;
            return (
              <Link
                key={cycle.id}
                href={href}
                aria-current={isSelected ? "page" : undefined}
                className={`flex min-h-24 items-start justify-between gap-3 border p-4 transition-colors ${
                  isSelected
                    ? "border-emerald-800 bg-emerald-50"
                    : "border-slate-200 bg-white hover:border-emerald-700"
                }`}
              >
                <span>
                  <span className="block font-semibold text-slate-900">
                    {cycle.nome}
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">
                    {cycle.inicio} a {cycle.fim}
                  </span>
                </span>
                <span
                  className={`shrink-0 rounded-full px-2 py-1 text-xs font-semibold ${
                    isOpen
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {isOpen ? "Aberto" : "Fechado"}
                </span>
              </Link>
            );
          })}
        </div>
      </Panel>
      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Panel
          title={
            currentCycle
              ? `Planejamento: ${currentCycle.nome}`
              : "Planejamento do ciclo"
          }
          description={
            cycleIsOpen
              ? "Edite as atividades e ações do ciclo aberto."
              : "Ciclo fechado: os dados ficam disponíveis somente para consulta."
          }
        >
          <div className="space-y-4">
            <label className="block text-sm font-semibold text-slate-700">
              Nome
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={!cycleIsOpen}
                className="mt-1 min-h-10 w-full border border-slate-300 px-3 font-normal disabled:bg-slate-100 disabled:text-slate-500"
              />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-semibold text-slate-700">
                Início
                <input
                  type="date"
                  value={start}
                  onChange={(event) => setStart(event.target.value)}
                  disabled={!cycleIsOpen}
                  className="mt-1 min-h-10 w-full border border-slate-300 px-3 font-normal disabled:bg-slate-100 disabled:text-slate-500"
                />
              </label>
              <label className="text-sm font-semibold text-slate-700">
                Fim
                <input
                  type="date"
                  value={end}
                  onChange={(event) => setEnd(event.target.value)}
                  disabled={!cycleIsOpen}
                  className="mt-1 min-h-10 w-full border border-slate-300 px-3 font-normal disabled:bg-slate-100 disabled:text-slate-500"
                />
              </label>
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold text-slate-700">
                Atividades deste ciclo
              </p>
              <div className="space-y-2">
                {options.map((activity) => (
                  <label
                    key={activity}
                    className="flex items-center gap-2 border border-slate-200 bg-slate-50 p-3 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={activities.includes(activity)}
                      onChange={() => toggle(activity)}
                      disabled={!cycleIsOpen}
                      className="h-4 w-4 accent-emerald-800"
                    />
                    {activity}
                  </label>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPublished(true)}
              disabled={!cycleIsOpen}
              className="min-h-10 w-full bg-emerald-800 px-4 text-sm font-semibold text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {!cycleIsOpen
                ? "Ciclo fechado — somente leitura"
                : published
                  ? "Ciclo publicado para os ACEs"
                  : "Publicar ciclo"}
            </button>
            <div className="flex flex-wrap items-center justify-between gap-2 border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
              <span>
                {published ? "Ciclo publicado" : "Revisão antes da publicação"}
              </span>
              <span>
                {start} a {end} · {activities.length} atividades ·{" "}
                {mappedTerritories.length} territórios
              </span>
            </div>
          </div>
        </Panel>

        <Panel
          title="Ações específicas por bairro"
          description="Direcione uma ação a um ou mais bairros dentro deste ciclo."
        >
          <div className="space-y-3">
            <input
              value={actionName}
              onChange={(event) => setActionName(event.target.value)}
              placeholder="Ex.: Mutirão de recuperação"
              disabled={!cycleIsOpen}
              className="min-h-10 w-full border border-slate-300 px-3 text-sm disabled:bg-slate-100"
            />
            <select
              value={actionActivity}
              onChange={(event) => setActionActivity(event.target.value)}
              disabled={!cycleIsOpen}
              className="min-h-10 w-full border border-slate-300 bg-white px-3 text-sm disabled:bg-slate-100"
            >
              {options.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <div className="grid max-h-40 gap-2 overflow-y-auto sm:grid-cols-2">
              {mappedTerritories.slice(0, 12).map((territory) => (
                <label
                  key={territory.id}
                  className="flex items-center gap-2 text-xs text-slate-700"
                >
                  <input
                    type="checkbox"
                    checked={actionTerritories.includes(territory.name)}
                    onChange={() => toggleTerritory(territory.name)}
                    disabled={!cycleIsOpen}
                    className="h-4 w-4 accent-emerald-800"
                  />
                  {territory.name}
                </label>
              ))}
            </div>
            <button
              type="button"
              onClick={addAction}
              disabled={
                !cycleIsOpen ||
                !actionName.trim() ||
                actionTerritories.length === 0
              }
              className="min-h-9 w-full border border-emerald-800 px-3 text-xs font-semibold text-emerald-800 enabled:hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Adicionar ação ao ciclo
            </button>
          </div>
          <div className="mt-5 border-t border-slate-200 pt-4">
            <p className="mb-2 text-sm font-semibold text-slate-700">
              Ações cadastradas ({actions.length})
            </p>
            {actions.length === 0 ? (
              <p className="text-xs text-slate-500">
                Nenhuma ação específica criada ainda.
              </p>
            ) : (
              <div className="space-y-2">
                {actions.map((action, index) => (
                  <div
                    key={`${action.name}-${index}`}
                    className="border border-emerald-200 bg-emerald-50 p-3"
                  >
                    <p className="text-sm font-semibold text-slate-900">
                      {action.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      {action.activity} · {action.territories.join(", ")}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
}
