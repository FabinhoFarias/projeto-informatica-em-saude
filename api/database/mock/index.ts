import { mockRecifeSamples, mockSamples } from "./data/laboratory";
import { mockRecifeStock, mockStock } from "./data/stock";
import {
  mockCycles,
  mockRecifeTerritories,
  mockTerritories,
} from "./data/territories";
import { mockUsers } from "./data/users";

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
