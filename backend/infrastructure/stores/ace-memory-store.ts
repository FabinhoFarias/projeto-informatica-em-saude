import crypto from "node:crypto";
import { properties } from "../mock-data/properties";

export type StoredRecord = Record<string, unknown> & { id: string };
const MOCK_SEED_MUNICIPALITIES = ["lagoa-de-itaenga", "recife"] as const;

const demoAceIds = ["u-4", "u-5", "u-8", "u-10"];
const recifeAceIds = ["recife-u-4", "recife-u-5"];
const assignedProperties = properties.filter(
  (property) => property.assignedAceId,
);
const seededVisitProperties = MOCK_SEED_MUNICIPALITIES.flatMap(
  (municipalityId) => {
    const municipalityProperties = assignedProperties.filter(
      (property) => property.municipalityId === municipalityId,
    );
    const neighborhoods = [
      ...new Set(municipalityProperties.map((p) => p.neighborhood)),
    ];
    return neighborhoods.flatMap((neighborhood, index) => {
      const group = municipalityProperties.filter(
        (p) => p.neighborhood === neighborhood,
      );
      const coverage =
        30 + (index * 40) / Math.max(1, neighborhoods.length - 1);
      return group
        .slice(0, Math.round((group.length * coverage) / 100))
        .map((property) => ({ property, municipalityId }));
    });
  },
);
const visits: StoredRecord[] = seededVisitProperties.map(
  ({ property, municipalityId }, index) => {
    const aceIds = municipalityId === "recife" ? recifeAceIds : demoAceIds;
    const aceId = property.assignedAceId ?? aceIds[index % aceIds.length];
    const dataAtividade = `2026-11-${String(17 + (index % 6)).padStart(2, "0")}`;
    const concluida = index % 19 !== 0 && index % 17 !== 0;
    return {
      id: `visita-seed-${index + 1}`,
      municipalityId,
      imovelId: property.id,
      aceId,
      cicloId:
        municipalityId === "recife" ? "recife-ciclo-2026-6" : "ciclo-2026-6",
      acesso:
        index % 19 === 0
          ? "RECUSA"
          : index % 17 === 0
            ? "FECHADO"
            : "REALIZADO",
      dataAtividade,
      formulario: {
        depositos: {
          A1: concluida ? index % 3 : 0,
          A2: concluida ? index % 2 : 0,
          B: concluida ? (index + 1) % 4 : 0,
          C: concluida ? index % 2 : 0,
          D1: concluida ? index % 3 : 0,
          D2: concluida ? (index + 1) % 3 : 0,
          E: concluida ? index % 2 : 0,
        },
        imovelInspecionado: concluida,
        quantidadeTubitos: concluida && index % 5 === 0 ? 2 : 0,
        depositosEliminados: concluida ? index % 3 : 0,
        imovelTratado: concluida && index % 4 === 0,
      },
      statusConteudo: "CONCLUIDO",
      status: "SINCRONIZADO",
      origem: "MOCK_SEED",
      createdAt: `${dataAtividade}T08:00:00-03:00`,
    };
  },
);
const occurrences: StoredRecord[] = [];
const attachments: StoredRecord[] = [];
const returns: StoredRecord[] = visits
  .filter((visit) => visit.acesso === "RECUSA" || visit.acesso === "FECHADO")
  .map((visit, index) => ({
    id: `retorno-seed-${index + 1}`,
    municipalityId: String(visit.municipalityId),
    imovelId: visit.imovelId,
    aceId: visit.aceId,
    cicloId: visit.cicloId,
    motivo: visit.acesso === "RECUSA" ? "RECUSA" : "FECHADO",
    status: "PENDENTE",
    createdAt: visit.createdAt,
  }));
const assignments: StoredRecord[] = Array.from({ length: 60 }, (_, index) => ({
  id: `atribuicao-${index + 1}`,
  municipalityId: "lagoa-de-itaenga",
  quarteiraoId: `quarteirao-${index + 1}`,
  aceId:
    index < 12
      ? demoAceIds[0]
      : index < 27
        ? demoAceIds[1]
        : index < 44
          ? demoAceIds[2]
          : demoAceIds[3],
  cicloId: "ciclo-2026-6",
  origem: "MOCK",
  createdAt: "2026-11-01T08:00:00-03:00",
})).concat(
  Array.from({ length: 91 }, (_, index) => ({
    id: `recife-atribuicao-${index + 1}`,
    municipalityId: "recife",
    quarteiraoId: `recife-quarteirao-${index + 1}`,
    aceId: recifeAceIds[index < 46 ? 0 : 1],
    cicloId: "recife-ciclo-2026-6",
    origem: "MOCK",
    createdAt: "2026-11-01T08:00:00-03:00",
  })),
);
const syncOperations = new Map<string, StoredRecord[]>();
const visitIdempotency = new Map<
  string,
  { actorId: string; fingerprint: string }
>();
const syncIdempotency = new Map<
  string,
  { actorId: string; fingerprint: string }
>();

function stableValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stableValue);
  if (typeof value !== "object" || value === null) return value;
  return Object.fromEntries(
    Object.entries(value)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, item]) => [key, stableValue(item)]),
  );
}

function fingerprint(value: unknown) {
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(stableValue(value)))
    .digest("hex");
}

function idempotencyKey(municipalityId: string, operationUuid: string) {
  return `${municipalityId}:${operationUuid}`;
}

function record(
  prefix: string,
  payload: Record<string, unknown>,
): StoredRecord {
  return { ...payload, id: `${prefix}-${crypto.randomUUID()}` };
}

export const aceMemoryStore = {
  createVisit(
    payload: Record<string, unknown>,
    userId: string,
    municipalityId: string,
    operationUuid: string,
  ) {
    const key = idempotencyKey(municipalityId, operationUuid);
    const digest = fingerprint(payload);
    const existingVisit = visits.find(
      (item) =>
        item.municipalityId === municipalityId &&
        item.operationUuid === operationUuid,
    );
    if (existingVisit) {
      const prior = visitIdempotency.get(key);
      if (prior?.actorId === userId && prior.fingerprint === digest) {
        return { outcome: "replayed" as const, record: existingVisit };
      }
      return { outcome: "conflict" as const, record: existingVisit };
    }
    const item = record("visita", {
      ...payload,
      operationUuid,
      municipalityId,
      aceId: userId,
      formulario: payload,
      statusConteudo: "CONCLUIDO",
      operacaoSync: {
        operationUuid,
        status: "RECEBIDA",
        recebidaEm: new Date().toISOString(),
      },
      createdAt: new Date().toISOString(),
      status: "SINCRONIZADO",
      origem: "API_MOCK",
    });
    visits.push(item);
    visitIdempotency.set(key, { actorId: userId, fingerprint: digest });
    return { outcome: "created" as const, record: item };
  },
  visit(id: string, municipalityId: string) {
    return (
      visits.find(
        (item) => item.id === id && item.municipalityId === municipalityId,
      ) ?? null
    );
  },
  visitsByProperty(propertyId: string, municipalityId: string) {
    return visits.filter(
      (item) =>
        item.imovelId === propertyId && item.municipalityId === municipalityId,
    );
  },
  visitsByAce(aceId: string, municipalityId: string) {
    return visits.filter(
      (item) => item.aceId === aceId && item.municipalityId === municipalityId,
    );
  },
  visits(filters: {
    aceId?: string;
    propertyId?: string;
    municipalityId: string;
  }) {
    return visits.filter(
      (item) =>
        (!filters.aceId || item.aceId === filters.aceId) &&
        (!filters.propertyId || item.imovelId === filters.propertyId) &&
        item.municipalityId === filters.municipalityId,
    );
  },
  latestVisit(propertyId: string, municipalityId: string) {
    return this.visitsByProperty(propertyId, municipalityId).at(-1) ?? null;
  },
  createOccurrence(
    visitId: string,
    payload: Record<string, unknown>,
    municipalityId: string,
  ) {
    const visit = this.visit(visitId, municipalityId);
    if (!visit) return null;
    const item = record("ocorrencia", {
      ...payload,
      municipalityId: visit.municipalityId,
      visitId,
      createdAt: new Date().toISOString(),
    });
    occurrences.push(item);
    return item;
  },
  occurrences(visitId: string | undefined, municipalityId: string) {
    return visitId
      ? occurrences.filter(
          (item) =>
            item.visitId === visitId && item.municipalityId === municipalityId,
        )
      : occurrences.filter((item) => item.municipalityId === municipalityId);
  },
  createAttachment(
    visitId: string,
    payload: Record<string, unknown>,
    municipalityId: string,
  ) {
    const visit = this.visit(visitId, municipalityId);
    if (!visit) return null;
    const attachmentId = `anexo-${crypto.randomUUID()}`;
    const item: StoredRecord = {
      id: attachmentId,
      ...payload,
      municipalityId: visit.municipalityId,
      visitId,
      storage: {
        mode: "SIMULADO",
        objectKey: `mock-private/${visit.municipalityId}/${attachmentId}`,
        contentStored: false,
      },
      createdAt: new Date().toISOString(),
      status: "VALIDADO_MOCK",
    };
    attachments.push(item);
    return item;
  },
  attachments(visitId: string, municipalityId: string) {
    return attachments.filter(
      (item) =>
        item.visitId === visitId && item.municipalityId === municipalityId,
    );
  },
  createReturn(
    payload: Record<string, unknown>,
    userId: string,
    municipalityId: string,
  ) {
    const item = record("retorno", {
      ...payload,
      municipalityId,
      aceId: userId,
      createdAt: new Date().toISOString(),
    });
    returns.push(item);
    return item;
  },
  returns(filters: {
    aceId?: string;
    propertyId?: string;
    cicloId?: string;
    municipalityId: string;
  }) {
    return returns.filter(
      (item) =>
        (!filters.aceId || item.aceId === filters.aceId) &&
        (!filters.propertyId || item.imovelId === filters.propertyId) &&
        (!filters.cicloId || item.cicloId === filters.cicloId) &&
        item.municipalityId === filters.municipalityId,
    );
  },
  upsertAssignment(payload: Record<string, unknown>, municipalityId: string) {
    const current = assignments.find(
      (item) =>
        item.quarteiraoId === payload.quarteiraoId &&
        item.municipalityId === municipalityId,
    );
    if (current)
      return Object.assign(
        current,
        {
          quarteiraoId: payload.quarteiraoId,
          aceId: payload.aceId,
          cicloId: payload.cicloId,
          municipalityId,
        },
        {
          updatedAt: new Date().toISOString(),
        },
      );
    const item = record("atribuicao", {
      ...payload,
      municipalityId,
      createdAt: new Date().toISOString(),
    });
    assignments.push(item);
    return item;
  },
  assignments(aceId: string | undefined, municipalityId: string) {
    return assignments.filter(
      (item) =>
        (!aceId || item.aceId === aceId) &&
        item.municipalityId === municipalityId,
    );
  },
  synchronize(
    operationUuid: string,
    payload: Record<string, unknown>,
    municipalityId: string,
  ) {
    const records = syncOperations.get(operationUuid) ?? [];
    const existing = records.find(
      (item) => item.municipalityId === municipalityId,
    );
    const key = idempotencyKey(municipalityId, operationUuid);
    const actorId = String(payload.userId ?? "");
    const digest = fingerprint(payload);
    if (existing) {
      const prior = syncIdempotency.get(key);
      if (prior?.actorId === actorId && prior.fingerprint === digest)
        return { outcome: "replayed" as const, record: existing };
      return { outcome: "conflict" as const, record: existing };
    }
    const item = record("sync", {
      ...payload,
      operationUuid,
      municipalityId,
      status: "SINCRONIZADO",
      synchronizedAt: new Date().toISOString(),
    });
    syncOperations.set(operationUuid, [...records, item]);
    syncIdempotency.set(key, { actorId, fingerprint: digest });
    return { outcome: "created" as const, record: item };
  },
  synchronization(operationUuid: string, municipalityId: string) {
    const records = syncOperations.get(operationUuid) ?? [];
    return (
      records.find((item) => item.municipalityId === municipalityId) ?? null
    );
  },
  synchronizations(municipalityId: string) {
    return [...syncOperations.values()]
      .flat()
      .filter((item) => item.municipalityId === municipalityId);
  },
};
