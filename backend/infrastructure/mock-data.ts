import { mockRecifeSamples, mockSamples } from "./mock-data/laboratory";
import { mockRecifeStock, mockStock } from "./mock-data/stock";
import {
  mockCycles,
  mockRecifeTerritories,
  mockTerritories,
} from "./mock-data/territories";
import { mockUsers } from "./mock-data/users";

/** Agregador de compatibilidade; os mocks ficam separados por domínio. */
export const mockApiData = {
  usuarios: mockUsers,
  territorios: [...mockTerritories, ...mockRecifeTerritories],
  ciclos: mockCycles,
  cobertura: {
    cicloId: "ciclo-2026-6",
    atribuidos: 996,
    visitados: 582,
    pendentes: 414,
    percentual: 58,
  },
  amostras: [...mockSamples, ...mockRecifeSamples],
  estoque: [...mockStock, ...mockRecifeStock],
};
