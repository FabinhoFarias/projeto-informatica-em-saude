import type { Property } from "../entities/property";

export interface PropertyRepository {
  list(filters: {
    search?: string;
    block?: number;
    assignedAceId?: string;
    municipalityId: string;
  }): Promise<Property[]>;
  findById(id: string, municipalityId: string): Promise<Property | null>;
}
