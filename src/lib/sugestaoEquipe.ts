import type { Cargo, Empreendimento, CategoriaEquipe } from '@/types/budget';
import { ENCARGOS_PADRAO } from './constantes';

interface SugestaoSeed extends Omit<Cargo, 'id'> {}

const c = (
  categoria: CategoriaEquipe,
  funcao: string,
  escala: Cargo['escala'],
  salarioBase: number,
  quantidade: number,
  beneficios: number,
  outros = 0,
): SugestaoSeed => ({
  categoria,
  funcao,
  escala,
  salarioBase,
  quantidade,
  beneficios,
  encargos: ENCARGOS_PADRAO,
  outrosCustos: outros,
});

export function sugerirEquipe(emp: Empreendimento): SugestaoSeed[] {
  const r: SugestaoSeed[] = [];
  r.push(c('Gestão Predial e Condominial', 'Gerente Predial', '5x2', 6500, 1, 800));
  if (emp.quantidadeUnidades >= 150 || emp.areaTotal >= 20000) {
    r.push(c('Gestão Predial e Condominial', 'Coordenador Operacional', '5x2', 4500, 1, 600));
  }
  const porteiros = Math.max(1, emp.quantidadeAcessos) * (emp.operacao24h ? 2 : 1);
  r.push(c('Segurança e Portaria', 'Porteiro', emp.operacao24h ? '12x36' : '5x2', 2200, porteiros, 350));

  const tec = Math.max(
    1,
    Math.round((emp.areaTotal || 0) / 8000) + Math.ceil((emp.quantidadeElevadores || 0) / 5),
  );
  r.push(c('Manutenção Predial', 'Técnico de Manutenção', '5x2', 3500, tec, 450, 300));

  const limp = Math.max(1, Math.round((emp.areaComum || 0) / 600));
  r.push(c('Limpeza e Conservação', 'Auxiliar de Limpeza', '5x2', 1800, limp, 300, 600));

  if (emp.areaVerde > 200) {
    r.push(c('Jardinagem', 'Jardineiro', '5x2', 2000, 1, 300, 200));
  }
  return r;
}
