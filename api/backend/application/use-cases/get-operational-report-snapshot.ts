import type { OperationalReportRepository } from "../../domain/repositories/operational-report-repository";

/** Carrega os registros-fonte de relatório sem depender do tipo de persistência. */
export class GetOperationalReportSnapshotUseCase {
  constructor(private readonly reports: OperationalReportRepository) {}

  execute(municipalityId: string, cycleId?: string) {
    return this.reports.snapshot({ municipalityId, cycleId });
  }
}
