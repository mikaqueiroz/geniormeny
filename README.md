# Geniormeny

App mobile-first de gestão de restaurantes: ficha técnica com fator de correção, estoque com baixa automática por venda, carrinho de compras consolidado por fornecedor e classificação de Menu Engineering.

## Stack

- **Frontend:** Expo (React Native) + TypeScript estrito
- **Backend:** Supabase (Postgres + Auth), acessado via camada de repositórios (`src/repositories/`)
- **Estado servidor:** React Query · **Estado local:** Zustand
- **Navegação:** React Navigation (bottom tabs, uma pilha nativa por aba)
- **Deploy web:** export estático do Expo publicado no Firebase Hosting

## Funcionalidades

1. Cadastro de ingredientes e fornecedores
2. Ficha técnica com cálculo automático de CF, peso líquido, custo por porção, food cost % e preço sugerido
3. Cardápio digital vinculado à ficha técnica (publicação bloqueada sem ficha técnica configurada)
4. Estoque com baixa automática por venda (trigger no banco) e registro manual de movimentações/contagem
5. Alertas de estoque mínimo
6. Carrinho de compras consolidado por fornecedor (gerado por automação SQL)
7. Dashboard executivo com KPIs (receita, lucro bruto, food cost %, CMV, ticket médio, valor em estoque, custo de desperdício, giro de estoque) e resumo de Menu Engineering
8. Registro de desperdício
9. Classificação de Menu Engineering (Estrela / Vaca Leiteira / Quebra-Cabeça / Cão), gerada mensalmente por automação SQL

## Estrutura de pastas

```
src/
  screens/           # uma pasta por tela, PascalCase
  components/        # componentes reutilizáveis (Card, Badge, Button, KpiCard...)
  repositories/      # camada de acesso a dados (Supabase) — telas nunca chamam o client direto
  hooks/             # hooks de dados (React Query) por cima dos repositórios
  lib/               # client do Supabase e lib/calculos.ts (fórmulas financeiras, puras e testáveis)
  navigation/         # bottom tabs + uma pilha nativa por aba
  store/             # Zustand — sessão/unidade atual
  theme/             # tokens de design (cores, tipografia, raios) exportados como constantes TS
  types/             # tipos gerados a partir do schema Supabase (docs/geniormeny_schema.sql)
docs/
  PRD_Geniormeny.md              # requisitos completos do produto
  geniormeny_schema.sql          # schema Supabase (Postgres)
  geniormeny_automacoes.sql      # carrinho de compras e Menu Engineering (pg_cron)
  seed.sql                       # seed inicial de exemplo (empresa/unidade/usuário)
```

## Rodando localmente

```bash
npm install
cp .env.example .env   # preencher com as credenciais do seu projeto Supabase
npm run web             # ou: npm run android / npm run ios
```

### Configurar o Supabase

O schema não é aplicado automaticamente — rode manualmente no **SQL Editor** do seu projeto Supabase, nesta ordem:

1. `docs/geniormeny_schema.sql`
2. `docs/geniormeny_automacoes.sql` (requer a extensão `pg_cron`)
3. Authentication → Users → criar um usuário
4. Editar `docs/seed.sql` com o UID desse usuário e rodar

> As tabelas `unidades`, `fichas_tecnicas`, `estoque_movimentacoes` e outras "filhas" (que não têm `unidade_id` direto) precisam de políticas de RLS além das que já vêm no schema original — sem elas, o Postgres bloqueia todo acesso via API mesmo com os dados corretos no banco. Peça as políticas completas caso o app volte a mostrar estados vazios com dados já cadastrados.

### Testes

```bash
npm test    # jest — cobre lib/calculos.ts (CF, custo por porção, food cost %, CMV, Menu Engineering...)
```

## Deploy (web)

```bash
npm run deploy:web
```

Isso exporta o build web estático (`expo export --platform web`) e publica no Firebase Hosting (projeto `geniormeny-prologapp`). As variáveis `EXPO_PUBLIC_*` do `.env` são embutidas no bundle nesse momento — mudou o `.env`, precisa rodar de novo.

## Limitações conhecidas (decisões conscientes do MVP)

- **Sem tela de recuperação de senha ou cadastro self-service** — só login (`supabase.auth.signInWithPassword`); usuários são criados manualmente pelo Dashboard do Supabase.
- **Carrinho de compras não é instantâneo** — é gerado pelo botão "Atualizar carrinho" ou pelo cron diário (06h) definido em `geniormeny_automacoes.sql`, não no momento exato em que uma venda derruba o estoque abaixo do mínimo.
- **CMV do dashboard é uma aproximação** — o schema não tem uma tabela de snapshot histórico de estoque, então o valor é reconstruído a partir do estoque atual, das compras recebidas e do custo do que foi vendido no período.
