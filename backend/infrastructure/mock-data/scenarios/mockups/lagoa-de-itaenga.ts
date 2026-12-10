/**
 * Mockup completo e autocontido da prefeitura de Lagoa de Itaenga.
 *
 * Para demonstrar outra prefeitura, duplique este arquivo, altere o município
 * e substitua os arrays territoriais, casas, usuários e registros. Nenhum dado
 * deste arquivo representa endereço ou pessoa real.
 */
import { initialUsers } from "@/backend/infrastructure/mock-data/scenarios/identidade/demo-users";
import {
  demoHeaders,
  demoRows,
} from "@/backend/infrastructure/mock-data/scenarios/ingestao/demo-data";
import { demoTerritories } from "@/backend/infrastructure/mock-data/scenarios/priorizacao/demo-data";
import { sectorPropertiesDemo } from "@/backend/infrastructure/mock-data/scenarios/visitas/demo-data";
import { casasTerritoriaisDemo } from "@/backend/infrastructure/mock-data/scenarios/territorios/casas-demo";
import {
  mappedTerritories,
  municipality,
  neighborhoods,
} from "@/backend/infrastructure/mock-data/scenarios/territorios/demo-data";

export const lagoaDeItaengaMockup = {
  id: "lagoa-de-itaenga",
  municipality,
  territories: mappedTerritories,
  neighborhoods,
  houses: casasTerritoriaisDemo,
  fieldVisits: sectorPropertiesDemo,
  users: initialUsers,
  prioritization: demoTerritories,
  ingestion: { headers: demoHeaders, rows: demoRows },
  metadata: {
    label: "Lagoa de Itaenga · demonstração acadêmica",
    ibgeCode: "2608503",
    source: "Diagnóstico municipal e dados fictícios para protótipo",
    realData: false,
  },
} as const;

export type PrefeituraMockup = typeof lagoaDeItaengaMockup;
