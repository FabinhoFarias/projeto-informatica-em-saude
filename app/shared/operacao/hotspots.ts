import type {
  AgentLocationEventDTO,
  LocationEventKind,
  MapBoundsDTO,
} from "@/app/api/contracts";

export type LocationKind = LocationEventKind;
export type AgentLocationEvent = AgentLocationEventDTO;

export interface HotspotCell {
  id: string;
  column: number;
  row: number;
  count: number;
  x: number;
  y: number;
}

export const GRID = { columns: 8, rows: 6 } as const;

export function positionInMap(
  event: Pick<AgentLocationEvent, "latitude" | "longitude">,
  bounds: MapBoundsDTO | null,
) {
  if (!bounds) return null;
  const x =
    (event.longitude - bounds.minLon) / (bounds.maxLon - bounds.minLon);
  const y =
    1 -
    (event.latitude - bounds.minLat) / (bounds.maxLat - bounds.minLat);
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    x < 0 ||
    x > 1 ||
    y < 0 ||
    y > 1
  )
    return null;
  return { x, y };
}

export function aggregateHotspots(
  events: AgentLocationEvent[],
  kind: LocationKind,
  bounds: MapBoundsDTO | null,
): HotspotCell[] {
  if (!bounds) return [];
  const cells = new Map<string, HotspotCell>();
  for (const event of events) {
    if (event.kind !== kind) continue;
    const position = positionInMap(event, bounds);
    if (!position) continue;
    const column = Math.min(
      GRID.columns - 1,
      Math.floor(position.x * GRID.columns),
    );
    const row = Math.min(GRID.rows - 1, Math.floor(position.y * GRID.rows));
    const id = `${column}-${row}`;
    const cell = cells.get(id) ?? {
      id,
      column,
      row,
      count: 0,
      x: (column + 0.5) / GRID.columns,
      y: (row + 0.5) / GRID.rows,
    };
    cell.count += 1;
    cells.set(id, cell);
  }
  return [...cells.values()].sort(
    (a, b) => b.count - a.count || a.id.localeCompare(b.id),
  );
}

export function latestAgentPositions(
  events: AgentLocationEvent[],
  bounds: MapBoundsDTO | null,
): AgentLocationEvent[] {
  if (!bounds) return [];
  const latest = new Map<string, AgentLocationEvent>();
  for (const event of events) {
    if (event.kind !== "posicao" || !positionInMap(event, bounds)) continue;
    const previous = latest.get(event.agentId);
    if (!previous || event.timestamp > previous.timestamp)
      latest.set(event.agentId, event);
  }
  return [...latest.values()];
}

