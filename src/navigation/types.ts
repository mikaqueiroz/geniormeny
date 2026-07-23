export type CardapioStackParamList = {
  CardapioLista: undefined;
  ProdutoDetalhe: { produto_id?: string };
  FichaTecnicaTela: { produto_id: string; produto_nome: string; preco_venda: number };
};

export type EstoqueStackParamList = {
  EstoqueLista: undefined;
  IngredienteMovimentacoes: { ingrediente_id: string; ingrediente_nome: string };
  NovaContagem: { ingrediente_id: string; ingrediente_nome: string; estoque_atual: number };
};

export type ComprasStackParamList = {
  ComprasLista: undefined;
  PedidoDetalhe: { pedido_id: string };
};

export type MaisStackParamList = {
  MaisMenu: undefined;
  IngredientesLista: undefined;
  IngredienteDetalhe: { ingrediente_id?: string };
  FornecedoresLista: undefined;
  FornecedorDetalhe: { fornecedor_id?: string };
  DesperdicioLista: undefined;
  NovoRegistroDesperdicio: undefined;
  MenuEngineeringTela: undefined;
  AlertasTela: undefined;
  NovaVenda: undefined;
};
