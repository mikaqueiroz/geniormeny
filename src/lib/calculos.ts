// Fórmulas financeiras do PRD (Seção 15). Funções puras — sem dependência de UI ou Supabase.
import type { ClassificacaoMenuEngineering } from '../types/database';

function dividir(numerador: number, denominador: number): number {
  // Evita NaN/Infinity vazarem para a UI quando um denominador ainda não foi preenchido (ex.: preço de venda = 0).
  return denominador === 0 ? 0 : numerador / denominador;
}

/** CF = Peso Bruto / Peso Líquido */
export function calcularFatorCorrecao(peso_bruto: number, peso_liquido: number): number {
  return dividir(peso_bruto, peso_liquido);
}

/** Peso Líquido = Peso Bruto / CF */
export function calcularPesoLiquido(peso_bruto: number, fator_correcao: number): number {
  return dividir(peso_bruto, fator_correcao);
}

/** Custo Real do Ingrediente = Custo Unitário Bruto × CF */
export function calcularCustoReal(custo_unitario_bruto: number, fator_correcao: number): number {
  return custo_unitario_bruto * fator_correcao;
}

/** Fator de Cocção = Peso Pós-Cocção / Peso Pré-Cocção */
export function calcularFatorCoccao(peso_pos_coccao: number, peso_pre_coccao: number): number {
  return dividir(peso_pos_coccao, peso_pre_coccao);
}

/** Custo da Receita = Σ (Quantidade do ingrediente × Custo Real do ingrediente) */
export function calcularCustoReceita(itens: { quantidade: number; custo_real: number }[]): number {
  return itens.reduce((total, item) => total + item.quantidade * item.custo_real, 0);
}

/** Custo por Porção = Custo da Receita / Rendimento (nº de porções) */
export function calcularCustoPorPorcao(custo_receita: number, rendimento_porcoes: number): number {
  return dividir(custo_receita, rendimento_porcoes);
}

/** Food Cost % = (Custo por Porção / Preço de Venda) × 100 */
export function calcularFoodCostPercentual(custo_por_porcao: number, preco_venda: number): number {
  return dividir(custo_por_porcao, preco_venda) * 100;
}

/** CMV = (Estoque Inicial + Compras − Estoque Final) / Período */
export function calcularCMV(params: {
  estoque_inicial: number;
  compras: number;
  estoque_final: number;
  periodo?: number;
}): number {
  const { estoque_inicial, compras, estoque_final, periodo = 1 } = params;
  return dividir(estoque_inicial + compras - estoque_final, periodo);
}

/** Lucro Bruto = Preço de Venda − Custo por Porção */
export function calcularLucroBruto(preco_venda: number, custo_por_porcao: number): number {
  return preco_venda - custo_por_porcao;
}

/** Lucro Líquido = Lucro Bruto − Despesas operacionais rateadas */
export function calcularLucroLiquido(lucro_bruto: number, despesas_operacionais_rateadas: number): number {
  return lucro_bruto - despesas_operacionais_rateadas;
}

/** Margem de Contribuição = Preço de Venda − Custos variáveis diretos */
export function calcularMargemContribuicao(preco_venda: number, custos_variaveis_diretos: number): number {
  return preco_venda - custos_variaveis_diretos;
}

/** Perda Financeira = (Peso Bruto − Peso Líquido) × Custo Unitário Bruto */
export function calcularPerdaFinanceira(
  peso_bruto: number,
  peso_liquido: number,
  custo_unitario_bruto: number
): number {
  return (peso_bruto - peso_liquido) * custo_unitario_bruto;
}

/** Preço de Venda Sugerido = Custo por Porção / Food Cost % meta */
export function calcularPrecoVendaSugerido(custo_por_porcao: number, food_cost_meta_percentual: number): number {
  return dividir(custo_por_porcao, food_cost_meta_percentual / 100);
}

/**
 * Classificação de Menu Engineering: cruza popularidade x margem de contribuição
 * contra a mediana do próprio período (regra de negócio da Seção 14 do PRD).
 */
export function classificarMenuEngineering(
  popularidade: number,
  mediana_popularidade: number,
  margem_contribuicao: number,
  mediana_margem: number
): ClassificacaoMenuEngineering {
  const popularidadeAlta = popularidade >= mediana_popularidade;
  const margemAlta = margem_contribuicao >= mediana_margem;

  if (popularidadeAlta && margemAlta) return 'estrela';
  if (popularidadeAlta && !margemAlta) return 'vaca_leiteira';
  if (!popularidadeAlta && margemAlta) return 'quebra_cabeca';
  return 'cao';
}

/** Giro de Estoque = CMV / estoque médio no período (Seção 20 do PRD) */
export function calcularGiroEstoque(cmv: number, estoque_medio: number): number {
  return dividir(cmv, estoque_medio);
}

/** Ticket Médio = receita total / número de pedidos (Seção 20 do PRD) */
export function calcularTicketMedio(receita_total: number, numero_pedidos: number): number {
  return dividir(receita_total, numero_pedidos);
}

/** Desperdício % = custo de perdas / custo total de compras no período (Seção 20 do PRD) */
export function calcularDesperdicioPercentual(custo_perdas: number, custo_total_compras: number): number {
  return dividir(custo_perdas, custo_total_compras) * 100;
}
