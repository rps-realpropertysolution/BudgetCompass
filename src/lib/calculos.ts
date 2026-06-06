import type {
  BudgetItem,
  Cargo,
  CenarioOcupacao,
  Empreendimento,
  KPIs,
  Laudo,
  TipoEmpreendimento,
} from '@/types/budget';
import { BENCHMARK_CUSTO_M2 } from './constantes';

export function calcularCustoMensalCargo(cargo: Cargo): number {
  const fatorEscala = cargo.escala === '12x36' ? 2 : 1;
  const custoUnitario =
    (cargo.salarioBase * (1 + cargo.encargos) + cargo.beneficios) * fatorEscala;
  return custoUnitario * cargo.quantidade + cargo.outrosCustos;
}

export function calcularTotalPessoal(cargos: Cargo[]): number {
  return cargos.reduce((acc, c) => acc + calcularCustoMensalCargo(c), 0);
}

export function calcularTotalBudgetCenario(
  items: BudgetItem[],
  cenario: CenarioOcupacao,
  totalPessoal: number,
): number {
  const totalItens = items
    .filter((i) => i.conta !== '605')
    .reduce((acc, i) => acc + (i[cenario] || 0), 0);
  return totalItens + totalPessoal;
}

export function calcularKPIs(
  items: BudgetItem[],
  cargos: Cargo[],
  emp: Empreendimento,
  cenario: CenarioOcupacao,
): KPIs {
  const totalPessoal = calcularTotalPessoal(cargos);
  const totalMensal = calcularTotalBudgetCenario(items, cenario, totalPessoal);
  const areaTotal = emp.areaTotal || 1;
  const unidades = emp.quantidadeUnidades || 1;
  return {
    totalMensal,
    custoUnidade: totalMensal / unidades,
    custoM2: totalMensal / areaTotal,
    percentualPessoal: totalMensal > 0 ? (totalPessoal / totalMensal) * 100 : 0,
    fundoReserva: totalMensal * 0.05,
    fundoContingencia: totalMensal * 0.05,
    inadimplencia: totalMensal * 0.03,
    totalComEncargos: totalMensal * 1.13,
  };
}

export function calcularRateioUnidade(
  total: number,
  fracao: number,
  totalFracoes: number,
): number {
  if (!totalFracoes) return 0;
  return total * (fracao / totalFracoes);
}

export function calcularCustoAnualLaudos(laudos: Laudo[]): number {
  const freq: Record<string, number> = {
    Mensal: 12,
    Trimestral: 4,
    Semestral: 2,
    Anual: 1,
    Bienal: 0.5,
  };
  return laudos
    .filter((l) => l.ativo)
    .reduce((a, l) => a + l.custoEstimado * (freq[l.periodicidade] ?? 1), 0);
}

export function custoAnualLaudo(l: Laudo): number {
  const freq: Record<string, number> = {
    Mensal: 12,
    Trimestral: 4,
    Semestral: 2,
    Anual: 1,
    Bienal: 0.5,
  };
  return l.custoEstimado * (freq[l.periodicidade] ?? 1);
}

export function benchmarkStatus(
  custoM2: number,
  tipo: TipoEmpreendimento,
): 'ok' | 'baixo' | 'alto' {
  const bench = BENCHMARK_CUSTO_M2[tipo];
  if (!bench) return 'ok';
  if (custoM2 < bench.min) return 'baixo';
  if (custoM2 > bench.max) return 'alto';
  return 'ok';
}
