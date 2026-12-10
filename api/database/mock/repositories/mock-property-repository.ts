import type { PropertyRepository } from "../../../backend/domain/repositories/property-repository";
import { properties } from "../data/properties";

export class MockPropertyRepository implements PropertyRepository {
  async list(filters: {
    search?: string;
    block?: number;
    assignedAceId?: string;
    municipalityId: string;
  }) {
    const search = filters.search?.trim().toLocaleLowerCase("pt-BR");
    return properties.filter((property) => {
      if (property.municipalityId !== filters.municipalityId) return false;
      if (filters.block !== undefined && property.block !== filters.block)
        return false;
      if (
        filters.assignedAceId &&
        property.assignedAceId !== filters.assignedAceId
      )
        return false;
      if (!search) return true;
      return [property.number, property.street, String(property.block)].some(
        (value) => value.toLocaleLowerCase("pt-BR").includes(search),
      );
    });
  }

  async findById(id: string, municipalityId: string) {
    return (
      properties.find(
        (property) =>
          property.id === id && property.municipalityId === municipalityId,
      ) ?? null
    );
  }
}
