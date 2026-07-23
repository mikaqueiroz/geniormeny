# Geniormeny

App mobile-first de gestão de restaurantes: centraliza ficha técnica, estoque, compras, fornecedores, desperdício, food cost e Menu Engineering em um único lugar — substituindo planilhas e decisões "no olho" por dados automáticos de custo, perda e rentabilidade.

## Links

- **App (produção):** https://geniormeny-prologapp.web.app
- **Repositório:** https://github.com/mikaqueiroz/geniormeny (privado)
- **Supabase:** projeto `geniormeny-prologapp` — id `pnozbphtsimbdkpkeoqt`, região `sa-east-1`
- **Firebase Console:** https://console.firebase.google.com/project/geniormeny-prologapp/overview

## Status atual — MVP construído

| Área | Status |
|---|---|
| Setup do projeto (Expo + Supabase + navegação) | ✅ |
| Design system (tokens de cor, tipografia, raios) | ✅ |
| Tipos TypeScript a partir do schema | ✅ |
| Camada de repositórios (acesso a dados) | ✅ |
| Cálculos financeiros (`lib/calculos.ts`) + 21 testes unitários | ✅ |
| As 9 telas do escopo funcional do MVP | ✅ |
| Tela de login | ✅ |
| Deploy web (Firebase Hosting) | ✅ |
| Schema + automações rodadas no Supabase | ✅ |
| Políticas de RLS completas | ✅ |

## Escopo funcional do MVP

1. Cadastro de ingredientes e fornecedores
2. Ficha técnica com cálculo automático de fator de correção (CF) e custo
3. Cardápio digital vinculado à ficha técnica (não publica sem ficha técnica configurada)
4. Estoque com baixa automática por venda
5. Alertas de estoque mínimo
6. Carrinho de compras consolidado por fornecedor
7. Dashboard executivo com KPIs essenciais
8. Registro de desperdício
9. Classificação de Menu Engineering

## Arquitetura (resumo)

- **Frontend:** Expo (React Native) + TypeScript, publicado como web app estático no Firebase Hosting
- **Backend:** Supabase (Postgres + Auth). Toda regra de estoque automático e Menu Engineering vive em funções SQL no banco (`docs/geniormeny_automacoes.sql`) — o app só lê o resultado, nunca reimplementa a lógica
- **Camada de dados:** telas nunca chamam o Supabase diretamente; sempre passam por `src/repositories/`
- **Isolamento multiunidade:** Row Level Security no Postgres, escopando cada consulta pela `unidade_id` do usuário autenticado

## Glossário

- **CF (Fator de Correção):** relação entre peso bruto e peso líquido de um ingrediente (perda de limpeza/preparo). `CF = Peso Bruto / Peso Líquido`.
- **Food Cost %:** participação do custo dos ingredientes no preço de venda de um prato.
- **CMV:** custo da mercadoria vendida no período.
- **Menu Engineering:** classificação de cada prato do cardápio em 4 quadrantes, cruzando popularidade (vendas) x margem de contribuição:
  - ⭐ **Estrela** — alta popularidade, alta margem → manter em destaque
  - 🐄 **Vaca Leiteira** — alta popularidade, baixa margem → avaliar aumento de preço ou redução de custo
  - 🧩 **Quebra-Cabeça** — baixa popularidade, alta margem → reposicionar no cardápio ou promover
  - 🐶 **Cão** — baixa popularidade, baixa margem → considerar remover do cardápio

## Como rodar / configurar o banco

Ver `README.md` do repositório — resumo:

1. `npm install`
2. Preencher `.env` com as credenciais do projeto Supabase
3. Rodar `docs/geniormeny_schema.sql` e `docs/geniormeny_automacoes.sql` no SQL Editor do Supabase
4. Criar um usuário em Authentication → Users e vincular via `docs/seed.sql`
5. `npm run web` (local) ou `npm run deploy:web` (publica no Firebase Hosting)

## Limitações conhecidas (decisões conscientes do MVP)

- **Sem cadastro self-service nem recuperação de senha** — usuários são criados manualmente pelo Supabase Dashboard.
- **Carrinho de compras não é instantâneo** — atualiza via botão manual ou cron diário (06h), não no exato momento em que uma venda derruba o estoque abaixo do mínimo.
- **CMV do dashboard é uma aproximação** — reconstruído a partir do estoque atual + compras recebidas + custo vendido, já que o schema não guarda snapshot histórico de estoque.

## Próximos passos (fora do MVP, roadmap do PRD)

- **Fase 2:** relatórios exportáveis (PDF/Excel), alertas inteligentes mais completos
- **Fase 3:** BI com insights automáticos, previsão de compras, modo offline
- **Fase 4:** precificação assistida por IA, benchmarking entre unidades, marketplace de fornecedores
