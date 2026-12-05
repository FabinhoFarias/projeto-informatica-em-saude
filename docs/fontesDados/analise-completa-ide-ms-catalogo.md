# Análise da IDE-MS e do catálogo de datasets

**Fonte analisada:** [IDE-MS — catálogo](https://ide.saude.gov.br/catalogue/)  
**Recurso enviado para investigação:** [dataset 386](https://ide.saude.gov.br/catalogue/#/dataset/386)  
**Data da análise:** 02/12/2026

## 1. O que é a IDE-MS

A IDE-MS é a Infraestrutura de Dados Espaciais do Ministério da Saúde. Ela
organiza, cataloga e disponibiliza dados geoespaciais relacionados à saúde
pública, permitindo visualizar camadas em mapas e consultar seus metadados.

O Relatório de Gestão Integrado do Ministério da Saúde descreve a IDE-MS como
uma plataforma pública baseada em GeoNode, integrada ao contexto da
Infraestrutura Nacional de Dados Espaciais (INDE). O relatório informa que a
plataforma reúne conjuntos geoespaciais e pode cruzar informações de fontes
como IBGE, INPE, INMET e CEMADEN.

Fonte oficial: [Relatório de Gestão Integrado 2025 — seção IDE-MS, p. 224](https://www.gov.br/saude/pt-br/acesso-a-informacao/auditorias/2025/relatorio-de-gestao-integrado/%40%40download/file/Relat%C3%B3rio%20de%20Gest%C3%A3o%20Integrado.pdf#page=224).

## 2. O que o catálogo oferece

O catálogo funciona como uma biblioteca de informações geoespaciais. Para cada
recurso, a página normalmente apresenta:

- título e descrição;
- órgão ou equipe responsável;
- categoria temática;
- palavras-chave;
- cobertura espacial;
- período de referência;
- data de publicação e atualização;
- licença e condições de uso;
- formato disponível;
- extensão para download;
- camada para visualização cartográfica;
- metadados técnicos;
- links para serviços geoespaciais.

O catálogo não deve ser confundido com uma base única de notificações de dengue
ou com um cadastro de imóveis. Cada dataset tem uma finalidade, escala,
periodicidade e regra de atualização própria.

## 3. Sobre o recurso 386

O endereço informado usa o identificador interno `386`. O número, sozinho, não
permite concluir o título, a finalidade ou as colunas do recurso. A página é
renderizada por uma aplicação web dinâmica e a identificação correta precisa
ser feita lendo o título, resumo e metadados exibidos no próprio catálogo.

Por isso, o dataset 386 não deve ser descrito como camada de dengue, malha de
bairros, cadastro de imóveis ou variável climática sem confirmação explícita na
página. O registro de origem deve guardar o título e a descrição oficiais que
aparecerem no catálogo.

## 4. Como avaliar um dataset da IDE-MS

Antes de baixar ou utilizar qualquer recurso, registrar:

| Campo | Pergunta de auditoria |
|---|---|
| Responsável | Qual órgão produziu e mantém o dado? |
| Finalidade | Para que o dataset foi criado? |
| Escala | Município, setor, unidade, ponto ou raster? |
| Período | É histórico, atual, mensal, semanal ou contínuo? |
| Atualização | Quando foi atualizado e com que frequência? |
| Geometria | Ponto, linha, polígono ou raster? |
| CRS | Qual sistema de referência espacial? |
| Cobertura | Inclui Pernambuco, Lagoa de Itaenga ou todo o Brasil? |
| Qualidade | Há campos ausentes, estimados ou generalizados? |
| Licença | O uso e a redistribuição são permitidos? |
| Privacidade | Contém endereço preciso, pessoa ou dado sensível? |

## 5. O que pode ser útil ao Vigia+

Sem presumir o conteúdo do dataset 386, a IDE-MS pode ajudar em quatro frentes:

### Territorialização

Camadas oficiais podem ajudar a comparar a divisão territorial usada pelo
Vigia+ com limites administrativos, regiões de saúde, áreas de cobertura ou
outras referências geográficas.

### Vigilância ambiental

Camadas ambientais e climáticas podem contextualizar áreas com condições
favoráveis à proliferação do vetor, desde que tenham periodicidade e escala
compatíveis com a análise.

### Planejamento da rede

Dados de unidades, serviços e infraestrutura podem ajudar a medir distância,
acesso e distribuição territorial da resposta municipal.

### Integração de fontes públicas

A principal contribuição da IDE-MS é oferecer um catálogo padronizado para
descobrir fontes que podem ser cruzadas com SINAN, IBGE e dados municipais.

Essas possibilidades são hipóteses de uso. A utilidade real depende do
conteúdo, da resolução e da atualização de cada dataset.

## 6. Limitações importantes

- Uma camada geográfica não representa automaticamente imóveis individuais.
- Um limite de bairro não substitui a territorialização operacional da
  prefeitura.
- Um mapa WMS serve para visualização e não necessariamente fornece os
  atributos brutos.
- Dados agregados não devem ser usados para inferir casos individuais.
- Diferenças de escala podem produzir associações espaciais enganosas.
- A ausência de um ponto não significa ausência do fenômeno.
- Atualizações de metodologia podem quebrar comparações históricas.
- Dados públicos continuam sujeitos à licença, origem e qualidade declaradas.

## 7. Procedimento de investigação do dataset 386

1. Abrir o recurso no catálogo.
2. Copiar título, resumo, responsável e palavras-chave.
3. Registrar extensão espacial e temporal.
4. Verificar a data da última atualização.
5. Ler a licença e as limitações de uso.
6. Conferir campos, unidades e sistema de referência.
7. Baixar uma amostra, quando houver download público.
8. Comparar a cobertura com Lagoa de Itaenga e Pernambuco.
9. Guardar o link, data de acesso e arquivo original.
10. Só então decidir se a camada é útil para operação, análise ou pesquisa.

## 8. Conclusão

A IDE-MS é uma fonte de descoberta e distribuição de dados geoespaciais do
Ministério da Saúde. Seu valor para o Vigia+ está em possibilitar a localização
de camadas oficiais que complementem a territorialização e a vigilância
ambiental municipal. O catálogo deve ser analisado dataset por dataset; o ID
386 não é suficiente para afirmar o conteúdo ou a utilidade do recurso.

## Fontes

- [Catálogo IDE-MS](https://ide.saude.gov.br/catalogue/)
- [Dataset 386](https://ide.saude.gov.br/catalogue/#/dataset/386)
- [Portal IDE-MS](https://ide.saude.gov.br/)
- [Relatório de Gestão Integrado 2025 — IDE-MS](https://www.gov.br/saude/pt-br/acesso-a-informacao/auditorias/2025/relatorio-de-gestao-integrado/%40%40download/file/Relat%C3%B3rio%20de%20Gest%C3%A3o%20Integrado.pdf#page=224)
- [Portal de Dados Abertos do SUS](https://dadosabertos.saude.gov.br/)
