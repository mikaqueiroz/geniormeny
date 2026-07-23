// Tipos gerados a partir de docs/geniormeny_schema.sql — mantenha em sincronia com o schema.

export type Papel = 'chef' | 'gestor' | 'comprador' | 'admin';
export type TipoMovimentacaoEstoque = 'entrada' | 'saida' | 'ajuste' | 'perda' | 'transferencia';
export type StatusPedidoCompra = 'rascunho' | 'enviado' | 'recebido' | 'cancelado';
export type TipoDesperdicio = 'limpeza' | 'preparo' | 'coccao' | 'validade' | 'operacional';
export type TipoAlerta =
  | 'estoque_baixo'
  | 'validade_proxima'
  | 'food_cost_alto'
  | 'margem_baixa'
  | 'desperdicio_excessivo'
  | 'preco_fornecedor_subiu';
export type ClassificacaoMenuEngineering = 'estrela' | 'vaca_leiteira' | 'quebra_cabeca' | 'cao';

export interface Empresa {
  id: string;
  nome: string;
  cnpj: string | null;
  created_at: string;
}

export interface Unidade {
  id: string;
  empresa_id: string;
  nome: string;
  endereco: string | null;
  created_at: string;
}

export interface Usuario {
  id: string;
  unidade_id: string;
  nome: string;
  papel: Papel;
  created_at: string;
}

export interface Fornecedor {
  id: string;
  unidade_id: string;
  nome: string;
  cnpj: string | null;
  contato_nome: string | null;
  email: string | null;
  telefone: string | null;
  prazo_entrega_dias: number;
  pedido_minimo: number;
  condicoes_comerciais: string | null;
  created_at: string;
}

export interface Ingrediente {
  id: string;
  unidade_id: string;
  nome: string;
  categoria: string | null;
  unidade_medida: string;
  sku: string | null;
  codigo_barras: string | null;
  estoque_atual: number;
  estoque_minimo: number;
  estoque_ideal: number;
  localizacao: string | null;
  custo_medio: number;
  ultimo_preco_compra: number | null;
  created_at: string;
  updated_at: string;
}

export interface IngredienteFornecedor {
  id: string;
  ingrediente_id: string;
  fornecedor_id: string;
  preco: number;
  is_preferido: boolean;
  lead_time_dias: number;
  pedido_minimo: number;
  created_at: string;
}

export interface LoteIngrediente {
  id: string;
  ingrediente_id: string;
  lote: string | null;
  validade: string | null;
  quantidade: number;
  created_at: string;
}

export interface ProdutoCardapio {
  id: string;
  unidade_id: string;
  nome: string;
  categoria: string | null;
  imagem_url: string | null;
  descricao: string | null;
  preco_venda: number;
  disponivel: boolean;
  tempo_preparo_min: number | null;
  created_at: string;
  updated_at: string;
}

export interface FichaTecnica {
  id: string;
  produto_id: string;
  rendimento_porcoes: number;
  modo_preparo: string | null;
  created_at: string;
  updated_at: string;
}

export interface FichaTecnicaItem {
  id: string;
  ficha_tecnica_id: string;
  ingrediente_id: string;
  quantidade: number;
  unidade: string;
  peso_bruto: number;
  fator_correcao: number;
  /** Coluna gerada pelo banco (peso_bruto / fator_correcao) — somente leitura. */
  peso_liquido: number;
  fator_coccao: number | null;
  observacoes: string | null;
}

export interface EstoqueMovimentacao {
  id: string;
  ingrediente_id: string;
  tipo: TipoMovimentacaoEstoque;
  quantidade: number;
  motivo: string | null;
  referencia_tipo: string | null;
  referencia_id: string | null;
  criado_por: string | null;
  created_at: string;
}

export interface ContagemInventario {
  id: string;
  unidade_id: string;
  ingrediente_id: string;
  quantidade_contada: number;
  quantidade_sistema: number;
  /** Coluna gerada pelo banco (quantidade_contada - quantidade_sistema) — somente leitura. */
  diferenca: number;
  contado_por: string | null;
  created_at: string;
}

export interface PedidoCompra {
  id: string;
  unidade_id: string;
  fornecedor_id: string;
  status: StatusPedidoCompra;
  valor_total: number;
  created_at: string;
  enviado_at: string | null;
  recebido_at: string | null;
}

export interface PedidoCompraItem {
  id: string;
  pedido_id: string;
  ingrediente_id: string;
  quantidade_sugerida: number;
  quantidade_pedida: number;
  preco_unitario: number;
}

export interface DesperdicioRegistro {
  id: string;
  unidade_id: string;
  ingrediente_id: string;
  tipo: TipoDesperdicio;
  quantidade: number;
  custo_unitario: number;
  /** Coluna gerada pelo banco (quantidade * custo_unitario) — somente leitura. */
  custo_total: number;
  registrado_por: string | null;
  created_at: string;
}

export interface Venda {
  id: string;
  unidade_id: string;
  data_venda: string;
  valor_total: number;
  forma_pagamento: string | null;
  created_at: string;
}

export interface VendaItem {
  id: string;
  venda_id: string;
  produto_id: string;
  quantidade: number;
  preco_unitario: number;
  custo_unitario: number | null;
}

export interface Alerta {
  id: string;
  unidade_id: string;
  tipo: TipoAlerta;
  referencia_tipo: string | null;
  referencia_id: string | null;
  mensagem: string;
  lido: boolean;
  created_at: string;
}

export interface MenuEngineeringClassificacao {
  id: string;
  produto_id: string;
  periodo: string;
  popularidade: number;
  margem_contribuicao: number;
  classificacao: ClassificacaoMenuEngineering;
  recomendacao: string | null;
  created_at: string;
}

/** Linhas aceitas na criação — omite defaults gerados pelo banco (id, timestamps, colunas `generated always as`). */
type InsertOf<TRow, TDefaultKeys extends keyof TRow> = Omit<TRow, TDefaultKeys> &
  Partial<Pick<TRow, TDefaultKeys>>;

export type EmpresaInsert = InsertOf<Empresa, 'id' | 'created_at'>;
export type UnidadeInsert = InsertOf<Unidade, 'id' | 'created_at'>;
export type UsuarioInsert = InsertOf<Usuario, 'created_at'>;
export type FornecedorInsert = InsertOf<
  Fornecedor,
  'id' | 'created_at' | 'prazo_entrega_dias' | 'pedido_minimo'
>;
export type IngredienteInsert = InsertOf<
  Ingrediente,
  'id' | 'created_at' | 'updated_at' | 'estoque_atual' | 'estoque_minimo' | 'estoque_ideal' | 'custo_medio' | 'unidade_medida'
>;
export type IngredienteFornecedorInsert = InsertOf<
  IngredienteFornecedor,
  'id' | 'created_at' | 'is_preferido' | 'lead_time_dias' | 'pedido_minimo'
>;
export type LoteIngredienteInsert = InsertOf<LoteIngrediente, 'id' | 'created_at' | 'quantidade'>;
export type ProdutoCardapioInsert = InsertOf<
  ProdutoCardapio,
  'id' | 'created_at' | 'updated_at' | 'preco_venda' | 'disponivel'
>;
export type FichaTecnicaInsert = InsertOf<
  FichaTecnica,
  'id' | 'created_at' | 'updated_at' | 'rendimento_porcoes'
>;
export type FichaTecnicaItemInsert = InsertOf<FichaTecnicaItem, 'id' | 'peso_liquido' | 'fator_correcao'>;
export type EstoqueMovimentacaoInsert = InsertOf<EstoqueMovimentacao, 'id' | 'created_at' | 'criado_por'>;
export type ContagemInventarioInsert = InsertOf<
  ContagemInventario,
  'id' | 'created_at' | 'diferenca' | 'contado_por'
>;
export type PedidoCompraInsert = InsertOf<PedidoCompra, 'id' | 'created_at' | 'status' | 'valor_total' | 'enviado_at' | 'recebido_at'>;
export type PedidoCompraItemInsert = InsertOf<PedidoCompraItem, 'id'>;
export type DesperdicioRegistroInsert = InsertOf<
  DesperdicioRegistro,
  'id' | 'created_at' | 'custo_total' | 'registrado_por'
>;
export type VendaInsert = InsertOf<Venda, 'id' | 'created_at' | 'data_venda' | 'valor_total'>;
export type VendaItemInsert = InsertOf<VendaItem, 'id' | 'quantidade'>;
export type AlertaInsert = InsertOf<Alerta, 'id' | 'created_at' | 'lido'>;
export type MenuEngineeringClassificacaoInsert = InsertOf<MenuEngineeringClassificacao, 'id' | 'created_at'>;

// supabase-js/postgrest-js exigem `Relationships` em cada tabela (mesmo vazio) — sem isso a
// inferência de tipos de .insert()/.update() cai silenciosamente para `never`.
// `Row` também precisa passar por um mapped type: uma `interface` "crua" não satisfaz o
// `extends Record<string, unknown>` que o postgrest-js exige internamente (interfaces não
// carregam assinatura de índice implícita, diferente de type aliases/mapped types).
type Tbl<TRow, TInsert, TUpdate> = {
  Row: { [K in keyof TRow]: TRow[K] };
  Insert: TInsert;
  Update: TUpdate;
  Relationships: [];
};

export interface Database {
  public: {
    Tables: {
      empresas: Tbl<Empresa, EmpresaInsert, Partial<EmpresaInsert>>;
      unidades: Tbl<Unidade, UnidadeInsert, Partial<UnidadeInsert>>;
      usuarios: Tbl<Usuario, UsuarioInsert, Partial<UsuarioInsert>>;
      fornecedores: Tbl<Fornecedor, FornecedorInsert, Partial<FornecedorInsert>>;
      ingredientes: Tbl<Ingrediente, IngredienteInsert, Partial<IngredienteInsert>>;
      ingrediente_fornecedor: Tbl<
        IngredienteFornecedor,
        IngredienteFornecedorInsert,
        Partial<IngredienteFornecedorInsert>
      >;
      lotes_ingredientes: Tbl<LoteIngrediente, LoteIngredienteInsert, Partial<LoteIngredienteInsert>>;
      produtos_cardapio: Tbl<ProdutoCardapio, ProdutoCardapioInsert, Partial<ProdutoCardapioInsert>>;
      fichas_tecnicas: Tbl<FichaTecnica, FichaTecnicaInsert, Partial<FichaTecnicaInsert>>;
      ficha_tecnica_itens: Tbl<FichaTecnicaItem, FichaTecnicaItemInsert, Partial<FichaTecnicaItemInsert>>;
      estoque_movimentacoes: Tbl<
        EstoqueMovimentacao,
        EstoqueMovimentacaoInsert,
        Partial<EstoqueMovimentacaoInsert>
      >;
      contagens_inventario: Tbl<
        ContagemInventario,
        ContagemInventarioInsert,
        Partial<ContagemInventarioInsert>
      >;
      pedidos_compra: Tbl<PedidoCompra, PedidoCompraInsert, Partial<PedidoCompraInsert>>;
      pedido_compra_itens: Tbl<PedidoCompraItem, PedidoCompraItemInsert, Partial<PedidoCompraItemInsert>>;
      desperdicio_registros: Tbl<
        DesperdicioRegistro,
        DesperdicioRegistroInsert,
        Partial<DesperdicioRegistroInsert>
      >;
      vendas: Tbl<Venda, VendaInsert, Partial<VendaInsert>>;
      venda_itens: Tbl<VendaItem, VendaItemInsert, Partial<VendaItemInsert>>;
      alertas: Tbl<Alerta, AlertaInsert, Partial<AlertaInsert>>;
      menu_engineering_classificacoes: Tbl<
        MenuEngineeringClassificacao,
        MenuEngineeringClassificacaoInsert,
        Partial<MenuEngineeringClassificacaoInsert>
      >;
    };
    Views: Record<string, never>;
    // Funções de docs/geniormeny_automacoes.sql — o app só as invoca (fn_gerar_carrinho_compras,
    // fn_classificar_menu_engineering), nunca reimplementa a lógica de negócio no cliente.
    Functions: {
      fn_gerar_carrinho_compras: {
        Args: { p_unidade_id: string };
        Returns: void;
      };
      fn_classificar_menu_engineering: {
        Args: { p_unidade_id: string; p_periodo?: string };
        Returns: void;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
