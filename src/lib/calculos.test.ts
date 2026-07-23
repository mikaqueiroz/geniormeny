import {
  calcularCMV,
  calcularCustoPorPorcao,
  calcularCustoReal,
  calcularCustoReceita,
  calcularDesperdicioPercentual,
  calcularFatorCoccao,
  calcularFatorCorrecao,
  calcularFoodCostPercentual,
  calcularGiroEstoque,
  calcularLucroBruto,
  calcularLucroLiquido,
  calcularMargemContribuicao,
  calcularPerdaFinanceira,
  calcularPesoLiquido,
  calcularPrecoVendaSugerido,
  calcularTicketMedio,
  classificarMenuEngineering,
} from './calculos';

describe('calculos financeiros (PRD Seção 15)', () => {
  test('calcularFatorCorrecao: 1kg bruto rende 800g líquido → CF 1.25', () => {
    expect(calcularFatorCorrecao(1000, 800)).toBeCloseTo(1.25);
  });

  test('calcularPesoLiquido: inverso do CF', () => {
    expect(calcularPesoLiquido(1000, 1.25)).toBeCloseTo(800);
  });

  test('calcularCustoReal: custo bruto x CF', () => {
    expect(calcularCustoReal(10, 1.25)).toBeCloseTo(12.5);
  });

  test('calcularFatorCoccao: peso pós/pré cocção', () => {
    expect(calcularFatorCoccao(700, 1000)).toBeCloseTo(0.7);
  });

  test('calcularCustoReceita: soma quantidade x custo real de cada item', () => {
    const custo = calcularCustoReceita([
      { quantidade: 2, custo_real: 5 },
      { quantidade: 1, custo_real: 10 },
    ]);
    expect(custo).toBeCloseTo(20);
  });

  test('calcularCustoPorPorcao: custo da receita dividido pelo rendimento', () => {
    expect(calcularCustoPorPorcao(20, 4)).toBeCloseTo(5);
  });

  test('calcularFoodCostPercentual: custo por porção sobre preço de venda', () => {
    expect(calcularFoodCostPercentual(5, 20)).toBeCloseTo(25);
  });

  test('calcularCMV: estoque inicial + compras - estoque final, dividido pelo período', () => {
    expect(
      calcularCMV({ estoque_inicial: 1000, compras: 500, estoque_final: 800, periodo: 1 })
    ).toBeCloseTo(700);
  });

  test('calcularLucroBruto: preço de venda - custo por porção', () => {
    expect(calcularLucroBruto(20, 5)).toBeCloseTo(15);
  });

  test('calcularLucroLiquido: lucro bruto - despesas rateadas', () => {
    expect(calcularLucroLiquido(15, 3)).toBeCloseTo(12);
  });

  test('calcularMargemContribuicao: preço de venda - custos variáveis diretos', () => {
    expect(calcularMargemContribuicao(20, 8)).toBeCloseTo(12);
  });

  test('calcularPerdaFinanceira: diferença de peso x custo unitário bruto', () => {
    expect(calcularPerdaFinanceira(1000, 800, 0.01)).toBeCloseTo(2);
  });

  test('calcularPrecoVendaSugerido: custo por porção / food cost meta', () => {
    expect(calcularPrecoVendaSugerido(9, 30)).toBeCloseTo(30);
  });

  test('calcularGiroEstoque: CMV / estoque médio', () => {
    expect(calcularGiroEstoque(700, 350)).toBeCloseTo(2);
  });

  test('calcularTicketMedio: receita total / número de pedidos', () => {
    expect(calcularTicketMedio(1000, 25)).toBeCloseTo(40);
  });

  test('calcularDesperdicioPercentual: custo de perdas / custo total de compras', () => {
    expect(calcularDesperdicioPercentual(50, 1000)).toBeCloseTo(5);
  });

  test('divisão por zero não deve gerar NaN/Infinity', () => {
    expect(calcularFatorCorrecao(100, 0)).toBe(0);
    expect(calcularFoodCostPercentual(5, 0)).toBe(0);
    expect(calcularCMV({ estoque_inicial: 0, compras: 0, estoque_final: 0, periodo: 0 })).toBe(0);
  });

  describe('classificarMenuEngineering', () => {
    test('popularidade alta + margem alta → estrela', () => {
      expect(classificarMenuEngineering(100, 50, 20, 10)).toBe('estrela');
    });

    test('popularidade alta + margem baixa → vaca_leiteira', () => {
      expect(classificarMenuEngineering(100, 50, 5, 10)).toBe('vaca_leiteira');
    });

    test('popularidade baixa + margem alta → quebra_cabeca', () => {
      expect(classificarMenuEngineering(10, 50, 20, 10)).toBe('quebra_cabeca');
    });

    test('popularidade baixa + margem baixa → cao', () => {
      expect(classificarMenuEngineering(10, 50, 5, 10)).toBe('cao');
    });
  });
});
