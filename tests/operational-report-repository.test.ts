import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { GetOperationalReportSnapshotUseCase } from "@/backend/application/use-cases/get-operational-report-snapshot";
import { InMemoryOperationalReportRepository } from "@/backend/infrastructure/repositories/in-memory-operational-report-repository";
import { MockOperationalReportRepository } from "@/backend/infrastructure/repositories/mock-operational-report-repository";
import { MockPropertyRepository } from "@/backend/infrastructure/repositories/mock-property-repository";
import { aceMemoryStore } from "@/backend/infrastructure/stores/ace-memory-store";

describe("caso de uso de snapshot de relatórios", () => {
  test("mantém o mesmo resultado com o repositório mockado e o adaptador em memória", async () => {
    const municipalityId = "lagoa-de-itaenga";
    const cycleId = "ciclo-2026-6";
    const mockRepository = new MockOperationalReportRepository(
      new MockPropertyRepository(),
      aceMemoryStore,
    );
    const fixture = await mockRepository.snapshot({ municipalityId });
    const inMemoryRepository = new InMemoryOperationalReportRepository(fixture);
    const mockCase = new GetOperationalReportSnapshotUseCase(mockRepository);
    const inMemoryCase = new GetOperationalReportSnapshotUseCase(
      inMemoryRepository,
    );

    const fromMock = await mockCase.execute(municipalityId, cycleId);
    const fromMemory = await inMemoryCase.execute(municipalityId, cycleId);

    assert.deepEqual(fromMemory, fromMock);
    assert.ok(fromMock.properties.length > 0);
    assert.ok(fromMock.visits.length > 0);
    assert.ok(
      fromMock.properties.every(
        (property) => property.municipalityId === municipalityId,
      ),
    );
    assert.ok(
      fromMock.visits.every(
        (visit) =>
          visit.municipalityId === municipalityId && visit.cicloId === cycleId,
      ),
    );

    assert.deepEqual(await inMemoryCase.execute("tenant-inexistente"), {
      properties: [],
      visits: [],
      returns: [],
    });
  });
});
