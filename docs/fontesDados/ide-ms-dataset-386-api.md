# IDE-MS dataset 386 — API e ingestão

Este documento trata exclusivamente de descoberta de metadados, download,
serviços geoespaciais e integração com o Vigia+.

## Identificação do recurso

O catálogo é uma aplicação dinâmica. O ID `386` é interno e não informa sozinho
o conteúdo. Registrar antes da ingestão:

```text
resource_id, title, abstract, owner, license,
created_at, updated_at, temporal_extent, spatial_extent,
crs, download_url, layer_name, attribute_names
```

## Padrões GeoNode a verificar

A IDE-MS é baseada em GeoNode. Os padrões documentados são:

```text
GET /api/v2/resources
GET /api/v2/resources/{id}
GET /api/v2/datasets/{id}
GET /datasets/{resource.alternate}/dataset_download
```

O recurso pode retornar em `resource.links[]` os tipos `metadata`, `OGC:WMS`,
`OGC:WFS` e `OGC:WCS`. O cliente deve usar os links retornados pelo catálogo,
sem montar URLs de GeoServer por tentativa. [GeoNode API Usage](https://docs.geonode.org/en/5.1.x/development/api/)

## Formatos

- GeoJSON: inspeção e pequenas consultas;
- Shapefile ZIP/GeoPackage: ingestão vetorial;
- CSV com coordenadas: pontos e indicadores;
- WFS: feições e atributos;
- WMS/WMTS: visualização;
- WCS/GeoTIFF: dados raster.

WMS não deve ser usado como fonte de treinamento; é uma camada de visualização.

## Adaptador e API futura

Criar `IdeMsGeoNodeSource` com `discover`, `fetchMetadata`, `download`,
`validate` e `normalize`. O job deve ser idempotente, versionado e guardar
metadado, checksum, CRS, licença e logs de transformação.

Endpoints internos sugeridos:

```text
GET  /v1/fontes-geoespaciais
GET  /v1/fontes-geoespaciais/{id}
GET  /v1/fontes-geoespaciais/{id}/versoes
POST /v1/ingestao/geoespacial/preview
POST /v1/ingestao/geoespacial/importacoes
GET  /v1/ingestao/geoespacial/importacoes/{id}
GET  /v1/territorios/{id}/indicadores
```

O frontend não deve chamar a IDE-MS diretamente. A API/job do Vigia+ deve
consultar a fonte, armazenar uma versão normalizada em PostgreSQL/PostGIS e
expor somente DTOs auditáveis.

## Próximos passos

1. Confirmar título e metadado do recurso 386.
2. Registrar download, WFS e WMS apresentados.
3. Testar uma extração para Lagoa de Itaenga.
4. Validar CRS, extensão, atributos e licença.
5. Implementar adaptador e teste de contrato.
6. Persistir versões e checksums.
7. Criar job agendado com alertas para indisponibilidade/schema.

Fontes: [IDE-MS dataset 386](https://ide.saude.gov.br/catalogue/#/dataset/386),
[Portal IDE-MS](https://ide.saude.gov.br/) e [GeoNode serviços OGC](https://docs.geonode.org/en/5.1.x/user-guide/datasets/remote/).
