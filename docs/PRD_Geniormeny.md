# Geniormeny — Documento de Requisitos de Produto (PRD)

Plataforma mobile-first de gestão de restaurantes: cardápio, fichas técnicas, estoque, compras, fornecedores, desperdício, food cost, rentabilidade e Menu Engineering.

---

## 1. Visão do Produto

O Geniormeny centraliza toda a operação de bastidores de restaurantes, cafés, bares, pizzarias, padarias, food trucks e dark kitchens em um único app: do cadastro do ingrediente até a decisão de tirar um prato do cardápio. A visão é substituir planilhas soltas e decisões "no olho" por dados automáticos de custo, perda e rentabilidade, disponíveis em tempo real no celular do gestor.

**Proposta de valor central:** transformar cada ingrediente comprado em uma decisão de precificação e cada venda em uma atualização automática de estoque — sem digitação manual redundante.

## 2. Objetivos de Negócio

- Reduzir o Food Cost médio em 3–8 p.p. nos primeiros 6 meses de uso.
- Reduzir o desperdício operacional mensurável em pelo menos 15%.
- Diminuir o tempo de criação de pedidos de compra de horas para minutos (via carrinho automático consolidado por fornecedor).
- Aumentar a margem de contribuição do cardápio via reclassificação mensal de Menu Engineering.
- Viabilizar decisões de precificação baseadas em CF (Fator de Correção) real, não estimado.

## 3. Personas

**Chef/Gerente de cozinha (Camila, 34):** cria fichas técnicas, ajusta fator de correção, decide preços sugeridos. Usa o app 2–3x/dia, principalmente em tablet ou celular na cozinha.

**Proprietário/Gestor financeiro (Rafael, 41):** olha o dashboard executivo, KPIs de CMV, lucro e relatórios mensais. Acessa 1x/dia, geralmente fora da cozinha.

**Comprador/Estoquista (Junior, 26):** recebe alertas de estoque baixo, monta e envia pedidos consolidados aos fornecedores. Uso intenso no celular, várias vezes ao dia.

**Franqueado/Rede (multi-unidade):** compara desempenho entre unidades, fornecedores e rankings de produtos.

## 4. Jornadas do Usuário

**Jornada 1 — Padronizar um prato novo:** cadastrar ingredientes → criar ficha técnica com CF → sistema calcula custo/porção → sugestão de preço de venda → publicar no cardápio digital.

**Jornada 2 — Operação diária:** produto vendido no PDV → baixa automática de estoque conforme receita → estoque abaixo do mínimo → item entra no carrinho de compras automaticamente → comprador revisa e envia pedido consolidado.

**Jornada 3 — Fechamento mensal:** dashboard consolida vendas, CMV, desperdício → Menu Engineering reclassifica os pratos (Estrela, Vaca Leiteira, Quebra-Cabeça, Cão) → BI sugere ações → gestor decide.

## 5. Requisitos Funcionais

1. **Cardápio Digital** — CRUD de itens com nome, categoria, imagem, descrição, preço, disponibilidade, tempo de preparo, rendimento, custo, food cost %, lucro bruto/líquido, popularidade, rentabilidade e classificação de Menu Engineering. Vínculo obrigatório 1:1 com Ficha Técnica.
2. **Ficha Técnica** — lista de ingredientes com quantidade, unidade, peso bruto/líquido, CF, fator de cocção, perda, custo unitário e total. Cálculo automático de custo de receita, custo por porção, food cost, lucro bruto/líquido, margem, rendimento, perda financeira e sugestão de preço.
3. **Gestão de Ingredientes** — cadastro com SKU, código de barras, estoque atual/mínimo/ideal, localização, validade, lote, custo médio, último preço de compra, histórico.
4. **Gestão de Fornecedores** — múltiplos fornecedores por ingrediente, fornecedor preferido e alternativos, preço, lead time, contato, CNPJ/CPF, pedido mínimo, condições comerciais.
5. **Estoque Inteligente** — baixa automática por venda/produção conforme receita; registros de entrada, saída, ajuste, perda, transferência e contagem; atualização em tempo real.
6. **Gestão de Desperdício** — cálculo de perda de limpeza, preparo, cocção, validade e operacional; indicadores de % e custo de desperdício diário/semanal/mensal.
7. **Carrinho de Compras Inteligente** — inclusão automática ao atingir estoque mínimo; agrupamento por fornecedor; quantidade sugerida editável; geração de pedido consolidado por fornecedor.
8. **Menu Engineering** — classificação automática mensal (Estrela ⭐, Vaca Leiteira 🐎, Quebra-Cabeça 🧩, Cão 🐶) com base em popularidade x rentabilidade; recomendações automáticas de ação.
9. **Dashboard Executivo** — KPIs de receita, lucro bruto/líquido, food cost, CMV, ticket médio, valor de estoque, custo de desperdício, giro de estoque, ranking de produtos e fornecedores.
10. **Business Intelligence** — insights automáticos textuais gerados a partir de variações de popularidade, margem e desperdício.
11. **Alertas Inteligentes** — notificações de estoque baixo, validade próxima, food cost alto, margem abaixo da meta, desperdício excessivo, aumento de preço de fornecedor.
12. **Relatórios** — exportação em PDF/Excel de estoque, compras, receitas, food cost, desperdício, rentabilidade, Menu Engineering, fornecedores e desempenho mensal.

## 6. Requisitos Não Funcionais

- Mobile-first, responsivo, com suporte offline-first (fila de sincronização local).
- Arquitetura em camadas (Clean Architecture): apresentação, domínio, dados, infraestrutura.
- Tempo de resposta < 300ms para operações de leitura em 95% das requisições.
- Disponibilidade ≥ 99.5%.
- Multiempresa/multiunidade desde o desenho do banco de dados.
- Criptografia em trânsito (TLS) e em repouso para dados sensíveis de fornecedores.
- Auditoria (log de quem alterou o quê e quando) em ingredientes, receitas e preços.
- Escalável horizontalmente; separação de módulos por domínio (bounded contexts).
- Acessibilidade: contraste mínimo AA, fontes ≥ 11px, áreas de toque ≥ 44px.

## 7. Arquitetura de Informação

```
Geniormeny
├── Dashboard
├── Cardápio Digital
│   └── Detalhe do Produto → Ficha Técnica
├── Fichas Técnicas
├── Ingredientes
├── Fornecedores
├── Estoque
│   ├── Movimentações
│   └── Contagem de Inventário
├── Compras
│   └── Carrinho Consolidado
├── Desperdício / Perdas
├── Menu Engineering (Matriz 2x2)
├── Relatórios
├── Analytics Mensal
└── Configurações
```

## 8. Fluxo de Navegação

Bottom Navigation com 5 destinos principais: **Início (Dashboard)**, **Cardápio**, **Estoque**, **Compras**, **Mais** (Fornecedores, Relatórios, Menu Engineering, Configurações). Botão de ação flutuante (FAB) no Cardápio para "Novo item" e no Estoque para "Nova contagem".

Fluxo obrigatório de dados: Criar Item de Cardápio → Criar Ficha Técnica → Cadastrar Ingredientes → Vincular Fornecedores → Gestão de Estoque → Venda do Produto → Baixa Automática → Atualização de Estoque → Detecção de Estoque Baixo → Carrinho Automático → Pedido ao Fornecedor → Atualização do Dashboard → Análise Mensal de Menu Engineering → Recomendações.

## 9. Wireframes de Baixa Fidelidade (descrição textual)

- **Dashboard:** cabeçalho com seletor de período, 4 KPI cards em grid 2x2, gráfico de linha de faturamento, lista de top 5 produtos, lista de alertas.
- **Cardápio:** busca + filtros por categoria (chips), grid de cards com imagem, nome, preço e badge de classificação Menu Engineering.
- **Ficha Técnica:** cabeçalho do prato, tabela de ingredientes expansível, resumo de custo fixo no rodapé.
- **Estoque:** lista com barra de progresso (estoque atual vs. mínimo), badge de localização, busca e filtro.
- **Carrinho de Compras:** blocos colapsáveis por fornecedor, rodapé fixo com total e CTA.

## 10. Mockups de Alta Fidelidade

Identidade visual mantida em todas as telas: fundo bege suave, tipografia marrom-escura, CTAs em laranja vibrante, cantos arredondados, sombras suaves, ícones outline finos, tipografia sans-serif moderna — inspirada em Apple HIG, Linear, Notion, Stripe Dashboard, Square POS, Toast POS e editoriais de alta gastronomia.

As telas 1 (Estoque e Calculadora de Quebras) e 2 (Carrinho de Compras Automatizado) já foram entregues como mockups interativos nesta conversa. As demais telas (Dashboard Executivo, Matriz de Menu Engineering, Ficha Técnica completa, Cadastro de Produto/Ingrediente/Fornecedor, Analytics Mensal, Ranking de Produtos/Fornecedores, Analytics de Desperdício, Histórico de Compras) devem seguir os mesmos tokens visuais descritos na Seção 11.

## 11. Design System

**Cores**
| Token | Valor | Uso |
|---|---|---|
| `bg-base` | Bege suave `#F7EFE1` | Fundo de telas e cards |
| `bg-surface` | Bege claro `#FBF6EA` | Cards elevados |
| `text-primary` | Marrom-escuro `#3B2A1A` | Texto principal |
| `text-secondary` | Marrom-claro `#8A7658` | Texto secundário/legendas |
| `accent` | Laranja vibrante `#D9682B` | CTAs, botões, métricas críticas |
| `border` | Bege-acinzentado `#E4D8BC` | Bordas e divisores |

**Tipografia:** sans-serif moderna. H1 22px/500, H2 18px/500, H3 16px/500, corpo 16px/400, legendas 11–12px/400. Apenas dois pesos (400 e 500).

**Componentes-base:** Bottom Navigation, Sticky Footer, FAB, KPI Cards, Cards expansíveis, busca, filtros, chips, tags, badges de status, tabelas inteligentes, indicadores de progresso, gráficos interativos, skeleton loading, estados vazios, modo escuro (paridade de tokens, fundo `#211A12`/texto `#F0E6D8`).

**Padrões de escrita:** frases curtas, verbo no infinitivo em botões ("Atualizar ficha técnica", "Enviar pedido consolidado"), sem ponto final em rótulos, sem "por favor".

## 12. Esquema de Banco de Dados (resumo relacional)

Principais tabelas: `empresas`, `unidades`, `usuarios`, `ingredientes`, `fornecedores`, `ingrediente_fornecedor`, `fichas_tecnicas`, `ficha_tecnica_itens`, `produtos_cardapio`, `estoque_movimentacoes`, `contagens_inventario`, `pedidos_compra`, `pedido_compra_itens`, `desperdicio_registros`, `vendas`, `venda_itens`, `alertas`, `menu_engineering_classificacoes`.

## 13. Modelo Entidade-Relacionamento (síntese)

```
empresas 1—N unidades
unidades 1—N ingredientes, fornecedores, produtos_cardapio, usuarios
ingredientes N—N fornecedores (via ingrediente_fornecedor: preço, lead_time, MOQ)
produtos_cardapio 1—1 fichas_tecnicas
fichas_tecnicas 1—N ficha_tecnica_itens N—1 ingredientes
vendas 1—N venda_itens N—1 produtos_cardapio
venda_itens → dispara estoque_movimentacoes (saída) conforme ficha_tecnica_itens
ingredientes 1—N estoque_movimentacoes, desperdicio_registros
pedidos_compra 1—N pedido_compra_itens N—1 ingredientes, 1—1 fornecedores
```

## 14. Regras de Negócio

- Todo item de cardápio deve ter uma ficha técnica vinculada antes de ser publicado.
- O CF (Fator de Correção) é obrigatório por ingrediente e recalcula peso líquido e custo real automaticamente.
- Baixa de estoque ocorre no momento da venda confirmada, nunca antes.
- Um ingrediente abaixo do estoque mínimo entra automaticamente no carrinho de compras, mesmo que já esteja em um pedido em aberto (com sinalização de "já em pedido").
- A quantidade sugerida de compra considera estoque ideal, consumo médio dos últimos 30 dias e lead time do fornecedor.
- A classificação de Menu Engineering é recalculada mensalmente, usando mediana de popularidade e margem de contribuição do período como eixos de corte.
- Alterações de preço de fornecedor acima de um limiar (ex.: 8%) disparam alerta automático.

## 15. Fórmulas de Cálculo

- **Fator de Correção (CF):** `CF = Peso Bruto / Peso Líquido`
- **Peso Líquido:** `Peso Bruto / CF`
- **Custo Real do Ingrediente:** `Custo Unitário Bruto × CF`
- **Fator de Cocção:** `Peso Pós-Cocção / Peso Pré-Cocção`
- **Custo da Receita:** `Σ (Quantidade do ingrediente × Custo Real do ingrediente)`
- **Custo por Porção:** `Custo da Receita / Rendimento (nº de porções)`
- **Food Cost %:** `(Custo por Porção / Preço de Venda) × 100`
- **CMV (Custo da Mercadoria Vendida):** `(Estoque Inicial + Compras − Estoque Final) / Período`
- **Lucro Bruto:** `Preço de Venda − Custo por Porção`
- **Lucro Líquido:** `Lucro Bruto − Despesas operacionais rateadas`
- **Margem de Contribuição:** `Preço de Venda − Custos variáveis diretos`
- **Perda Financeira:** `(Peso Bruto − Peso Líquido) × Custo Unitário Bruto`
- **Preço de Venda Sugerido:** `Custo por Porção / Food Cost % meta`
- **Classificação de Menu Engineering:** cruzamento de Popularidade (acima/abaixo da mediana de unidades vendidas) x Margem de Contribuição (acima/abaixo da mediana) → Estrela (alta/alta), Vaca Leiteira (alta pop./baixa margem), Quebra-Cabeça (baixa pop./alta margem), Cão (baixa/baixa).

## 16. Especificação do Dashboard Executivo

KPIs primários em cards: Receita, Lucro Bruto, Lucro Líquido, Food Cost %, CMV, Ticket Médio, Valor de Estoque, Custo de Desperdício, Giro de Estoque. Gráficos: série temporal de faturamento (linha), matriz de Menu Engineering (dispersão 2x2), ranking de produtos/fornecedores (barras horizontais). Filtros por período, unidade e categoria de produto. Exportação PDF/Excel a partir de qualquer visão.

## 17. Arquitetura de API

REST/GraphQL sobre Clean Architecture, com módulos independentes por domínio: `menu-service`, `recipe-service`, `inventory-service`, `procurement-service`, `supplier-service`, `waste-service`, `analytics-service`, `notification-service`. Autenticação via OAuth2/JWT, multiempresa por `tenant_id` em todas as chamadas. Eventos assíncronos (fila) para: venda confirmada → baixa de estoque → verificação de estoque mínimo → geração de item no carrinho → recálculo de KPIs.

## 18. Recursos de IA

- Geração automática de insights textuais de BI a partir de variações estatísticas mês a mês.
- Sugestão de preço de venda com base em food cost meta e elasticidade histórica.
- Previsão de necessidade de compra (forecast) com base em sazonalidade de vendas.
- Classificação assistida de Menu Engineering com recomendações de ação priorizadas.
- Detecção de anomalias de desperdício e de variação de preço de fornecedor.

## 19. Fluxos de Automação

1. Venda → baixa de estoque → verificação de mínimo → item no carrinho → notificação ao comprador.
2. Pedido de compra enviado → recebimento → atualização de custo médio do ingrediente → recálculo de custo de todas as fichas técnicas que o utilizam.
3. Fechamento mensal → recálculo de Menu Engineering → geração de insights → alertas de ação recomendada.
4. Validade próxima → alerta → sugestão de uso prioritário ou descarte controlado (registro de perda).

## 20. Definições de KPI

- **Food Cost %:** participação do custo de ingredientes no preço de venda.
- **CMV:** custo da mercadoria vendida no período.
- **Ticket Médio:** receita total / número de pedidos.
- **Giro de Estoque:** CMV / estoque médio no período.
- **Desperdício %:** custo de perdas / custo total de compras no período.

## 21. Critérios de Aceitação (exemplos)

- Dado um ingrediente com peso bruto e líquido informados, o sistema deve calcular o CF automaticamente e refletir no custo da ficha técnica em até 1 segundo.
- Dado que uma venda é confirmada, o estoque de cada ingrediente da receita deve ser debitado automaticamente e o carrinho de compras deve ser atualizado se o estoque mínimo for atingido.
- Dado o fechamento do mês, cada produto do cardápio deve receber uma classificação de Menu Engineering visível no dashboard.

## 22. Roadmap de Desenvolvimento

**Fase 1 (MVP, 0–3 meses):** Cardápio, Ficha Técnica, Ingredientes, Fornecedores, Estoque com baixa automática, Carrinho de Compras, Dashboard básico.
**Fase 2 (3–6 meses):** Desperdício detalhado, Menu Engineering automático, Relatórios PDF/Excel, Alertas inteligentes.
**Fase 3 (6–9 meses):** BI com insights automáticos, previsão de compras, modo offline completo, multiunidade.
**Fase 4 (9–12 meses):** IA de precificação, benchmarking entre unidades/rede, marketplace de fornecedores.

## 23. Backlog Priorizado (visão inicial)

1. Cadastro de ingredientes e fornecedores
2. Ficha técnica com cálculo de CF e custo automático
3. Cardápio digital vinculado à ficha técnica
4. Estoque com baixa automática por venda
5. Alertas de estoque mínimo
6. Carrinho de compras consolidado por fornecedor
7. Dashboard executivo com KPIs essenciais
8. Registro e cálculo de desperdício
9. Classificação automática de Menu Engineering
10. Relatórios exportáveis
11. BI com insights automáticos
12. Modo offline e sincronização

## 24. Plano de Escalabilidade Futura

- Suporte nativo a redes multiunidade com benchmarking comparativo.
- Integração com PDVs de mercado (ex.: sistemas de ponto de venda de terceiros) via API.
- Marketplace de fornecedores dentro do próprio app para cotação automática.
- Módulo de previsão de demanda com machine learning para compras just-in-time.
- Internacionalização (multi-idioma e multi-moeda) mantendo o português como padrão inicial.
- Camada de white-label para redes/franquias personalizarem cores dentro dos tokens do design system.

---

*Este PRD é a base funcional e visual completa para as equipes de Produto, UX/UI, Engenharia, QA e Desenvolvimento construírem o Geniormeny sem necessidade de especificações adicionais nesta fase de MVP.*
