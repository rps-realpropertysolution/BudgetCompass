import type {
  BudgetItem,
  Cargo,
  CategoriaEquipe,
  Laudo,
  TipoEmpreendimento,
} from '@/types/budget';
import { gerarId } from './formato';

export const RPS = {
  navy: '#201e5a',
  blue: '#0077b6',
  cyan: '#02b4d7',
  sky: '#97d8e8',
  ice: '#ccebf3',
  light: '#eaf6fb',
} as const;

export const BENCHMARK_CUSTO_M2: Record<
  TipoEmpreendimento,
  { min: number; max: number }
> = {
  Corporativo: { min: 12, max: 18 },
  Logístico: { min: 4, max: 7 },
  Multifamily: { min: 6, max: 16 },
  Misto: { min: 8, max: 14 },
};

export const ENCARGOS_PADRAO = 0.7;

export const INDICES_REAJUSTE_PADRAO = { igpm: 4.5, ipca: 5.1, dissidio: 5.5 };

export const CATEGORIA_COR: Record<
  CategoriaEquipe,
  { bg: string; border: string; text: string; badge: string }
> = {
  'Gestão Predial e Condominial': {
    bg: '#eff6ff',
    border: '#93c5fd',
    text: '#1e3a8a',
    badge: '#1d4ed8',
  },
  'Manutenção Predial': {
    bg: '#fef3c7',
    border: '#fcd34d',
    text: '#78350f',
    badge: '#d97706',
  },
  'Limpeza e Conservação': {
    bg: '#f0fdf4',
    border: '#86efac',
    text: '#14532d',
    badge: '#16a34a',
  },
  'Segurança e Portaria': {
    bg: '#fef2f2',
    border: '#fca5a5',
    text: '#7f1d1d',
    badge: '#dc2626',
  },
  Jardinagem: {
    bg: '#f0fdf4',
    border: '#4ade80',
    text: '#14532d',
    badge: '#15803d',
  },
  'Síndico Profissional': {
    bg: '#faf5ff',
    border: '#c4b5fd',
    text: '#4c1d95',
    badge: '#7c3aed',
  },
};

export const CATEGORIAS_EQUIPE: CategoriaEquipe[] = [
  'Gestão Predial e Condominial',
  'Manutenção Predial',
  'Limpeza e Conservação',
  'Segurança e Portaria',
  'Jardinagem',
  'Síndico Profissional',
];

type CargoSeed = Omit<Cargo, 'id'>;

export const CARGOS_PADRAO: CargoSeed[] = [
  { categoria: 'Gestão Predial e Condominial', funcao: 'Gerente Predial', escala: '5x2', salarioBase: 6500, quantidade: 1, encargos: ENCARGOS_PADRAO, beneficios: 800, outrosCustos: 0 },
  { categoria: 'Segurança e Portaria', funcao: 'Porteiro', escala: '12x36', salarioBase: 2200, quantidade: 2, encargos: ENCARGOS_PADRAO, beneficios: 350, outrosCustos: 0 },
  { categoria: 'Segurança e Portaria', funcao: 'Controlador de Acesso', escala: '12x36', salarioBase: 2200, quantidade: 2, encargos: ENCARGOS_PADRAO, beneficios: 350, outrosCustos: 0 },
  { categoria: 'Gestão Predial e Condominial', funcao: 'Recepcionista', escala: '5x2', salarioBase: 2500, quantidade: 1, encargos: ENCARGOS_PADRAO, beneficios: 400, outrosCustos: 0 },
  { categoria: 'Limpeza e Conservação', funcao: 'Auxiliar de Limpeza', escala: '5x2', salarioBase: 1800, quantidade: 3, encargos: ENCARGOS_PADRAO, beneficios: 300, outrosCustos: 600 },
  { categoria: 'Jardinagem', funcao: 'Jardineiro', escala: '5x2', salarioBase: 2000, quantidade: 1, encargos: ENCARGOS_PADRAO, beneficios: 300, outrosCustos: 200 },
  { categoria: 'Manutenção Predial', funcao: 'Técnico de Manutenção', escala: '5x2', salarioBase: 3500, quantidade: 1, encargos: ENCARGOS_PADRAO, beneficios: 450, outrosCustos: 300 },
  { categoria: 'Segurança e Portaria', funcao: 'Vigilante', escala: '12x36', salarioBase: 2800, quantidade: 2, encargos: ENCARGOS_PADRAO, beneficios: 350, outrosCustos: 0 },
];

export const criarCargosPadrao = (): Cargo[] =>
  CARGOS_PADRAO.map((c) => ({ ...c, id: gerarId() }));

type ContaSeed = Omit<BudgetItem, 'id' | 'previsto2024' | 'realizadoAtual' | 'cenario1' | 'cenario2' | 'cenario3' | 'observacoes'>;

const CONTAS_SEED: ContaSeed[] = [
  { conta: '495', descricao: 'Energia Elétrica – Áreas Comuns', tipo: 'Tarifa', categoria: 'Tarifas Públicas e Concessionárias', indiceReajuste: 'IPCA' },
  { conta: '496', descricao: 'Água e Esgoto – Áreas Comuns', tipo: 'Tarifa', categoria: 'Tarifas Públicas e Concessionárias', indiceReajuste: 'IPCA' },
  { conta: '497', descricao: 'Gás Natural', tipo: 'Tarifa', categoria: 'Tarifas Públicas e Concessionárias', indiceReajuste: 'IPCA' },
  { conta: '498', descricao: 'Telefone / Internet Condomínio', tipo: 'Contrato', categoria: 'Tarifas Públicas e Concessionárias', indiceReajuste: 'IPCA' },
  { conta: '621', descricao: 'IPTU Áreas Comuns', tipo: 'Tarifa', categoria: 'Tarifas Públicas e Concessionárias', indiceReajuste: 'Fixo' },
  { conta: '502', descricao: 'Contrato de Manutenção Predial', tipo: 'Contrato', categoria: 'Manutenção Predial', indiceReajuste: 'IGP-M' },
  { conta: '503', descricao: 'Manutenção Elétrica – Avulso', tipo: 'Avulso', categoria: 'Manutenção Predial', indiceReajuste: 'IPCA' },
  { conta: '504', descricao: 'Manutenção Hidráulica – Avulso', tipo: 'Avulso', categoria: 'Manutenção Predial', indiceReajuste: 'IPCA' },
  { conta: '505', descricao: 'Manutenção de Ar-Condicionado (PMOC)', tipo: 'Contrato', categoria: 'Manutenção Predial', indiceReajuste: 'IGP-M' },
  { conta: '506', descricao: 'Manutenção de Grupos Geradores', tipo: 'Contrato', categoria: 'Manutenção Predial', indiceReajuste: 'IGP-M' },
  { conta: '507', descricao: 'Manutenção de CFTV / Câmeras', tipo: 'Contrato', categoria: 'Manutenção Predial', indiceReajuste: 'IGP-M' },
  { conta: '508', descricao: 'Manutenção de Cancelas e Portões', tipo: 'Contrato', categoria: 'Manutenção Predial', indiceReajuste: 'IGP-M' },
  { conta: '509', descricao: 'Manutenção de Bombas e Reservatórios', tipo: 'Contrato', categoria: 'Manutenção Predial', indiceReajuste: 'IGP-M' },
  { conta: '510', descricao: 'Manutenção de Para-raios (SPDA)', tipo: 'Contrato', categoria: 'Manutenção Predial', indiceReajuste: 'IGP-M' },
  { conta: '511', descricao: 'Pequenos Reparos e Material de Construção', tipo: 'Avulso', categoria: 'Manutenção Predial', indiceReajuste: 'IPCA' },
  { conta: '521', descricao: 'Contrato de Manutenção de Elevadores', tipo: 'Contrato', categoria: 'Elevadores', indiceReajuste: 'IGP-M' },
  { conta: '522', descricao: 'Modernização / Peças de Elevadores', tipo: 'Avulso', categoria: 'Elevadores', indiceReajuste: 'IPCA' },
  { conta: '644', descricao: 'Inspeção Anual NR-12 / ABNT', tipo: 'Avulso', categoria: 'Elevadores', indiceReajuste: 'IPCA' },
  { conta: '530', descricao: 'Contrato de Vigilância Patrimonial', tipo: 'Contrato', categoria: 'Segurança e Combate a Incêndio', indiceReajuste: 'Dissídio' },
  { conta: '531', descricao: 'Manutenção Sistema de Alarme', tipo: 'Contrato', categoria: 'Segurança e Combate a Incêndio', indiceReajuste: 'IGP-M' },
  { conta: '532', descricao: 'Manutenção de Extintores', tipo: 'Contrato', categoria: 'Segurança e Combate a Incêndio', indiceReajuste: 'IGP-M' },
  { conta: '533', descricao: 'Manutenção de Hidrantes e Sprinklers', tipo: 'Contrato', categoria: 'Segurança e Combate a Incêndio', indiceReajuste: 'IGP-M' },
  { conta: '736', descricao: 'AVCB / CLCB – Bombeiros', tipo: 'Avulso', categoria: 'Segurança e Combate a Incêndio', indiceReajuste: 'Fixo' },
  { conta: '540', descricao: 'Contrato de Limpeza e Conservação', tipo: 'Contrato', categoria: 'Limpeza e Sanificação', indiceReajuste: 'Dissídio' },
  { conta: '541', descricao: 'Material de Limpeza', tipo: 'Avulso', categoria: 'Limpeza e Sanificação', indiceReajuste: 'IPCA' },
  { conta: '542', descricao: 'Limpeza de Fachada / Vidros', tipo: 'Avulso', categoria: 'Limpeza e Sanificação', indiceReajuste: 'IPCA' },
  { conta: '543', descricao: "Limpeza de Caixa d'Água", tipo: 'Avulso', categoria: 'Limpeza e Sanificação', indiceReajuste: 'IPCA' },
  { conta: '544', descricao: 'Dedetização e Desratização', tipo: 'Contrato', categoria: 'Limpeza e Sanificação', indiceReajuste: 'IGP-M' },
  { conta: '549', descricao: 'Coleta Seletiva / Gestão de Resíduos', tipo: 'Contrato', categoria: 'Limpeza e Sanificação', indiceReajuste: 'IGP-M' },
  { conta: '551', descricao: 'Contrato de Jardinagem e Paisagismo', tipo: 'Contrato', categoria: 'Jardinagem e Paisagismo', indiceReajuste: 'IGP-M' },
  { conta: '552', descricao: 'Material e Insumos de Jardinagem', tipo: 'Avulso', categoria: 'Jardinagem e Paisagismo', indiceReajuste: 'IPCA' },
  { conta: '553', descricao: 'Irrigação Automatizada', tipo: 'Contrato', categoria: 'Jardinagem e Paisagismo', indiceReajuste: 'IGP-M' },
  { conta: '555', descricao: 'Alvará de Funcionamento', tipo: 'Avulso', categoria: 'Taxas, Licenças e Serviços', indiceReajuste: 'Fixo' },
  { conta: '557', descricao: 'Seguro do Condomínio', tipo: 'Contrato', categoria: 'Taxas, Licenças e Serviços', indiceReajuste: 'IPCA' },
  { conta: '558', descricao: 'Assessoria Jurídica', tipo: 'Contrato', categoria: 'Taxas, Licenças e Serviços', indiceReajuste: 'IGP-M' },
  { conta: '572', descricao: 'Tarifas Bancárias e IOF', tipo: 'Avulso', categoria: 'Despesas Bancárias', indiceReajuste: 'Fixo' },
  { conta: '574', descricao: 'Administradora do Condomínio', tipo: 'Contrato', categoria: 'Despesas Administrativas', indiceReajuste: 'IGP-M' },
  { conta: '575', descricao: 'Contador / Escritório Contábil', tipo: 'Contrato', categoria: 'Despesas Administrativas', indiceReajuste: 'IGP-M' },
  { conta: '579', descricao: 'Uniformes e EPI', tipo: 'Avulso', categoria: 'Despesas Gerais', indiceReajuste: 'IPCA' },
  { conta: '648', descricao: 'Outras Despesas Gerais', tipo: 'Avulso', categoria: 'Despesas Gerais', indiceReajuste: 'IPCA' },
  { conta: '605', descricao: 'Pessoal e Encargos Sociais (CLT)', tipo: 'CLT', categoria: 'Pessoal e Encargos', indiceReajuste: 'Dissídio' },
];

export const CATEGORIAS_BUDGET = [
  'Tarifas Públicas e Concessionárias',
  'Manutenção Predial',
  'Elevadores',
  'Segurança e Combate a Incêndio',
  'Limpeza e Sanificação',
  'Jardinagem e Paisagismo',
  'Taxas, Licenças e Serviços',
  'Despesas Bancárias',
  'Despesas Administrativas',
  'Despesas Gerais',
  'Pessoal e Encargos',
];

export const criarBudgetPadrao = (): BudgetItem[] =>
  CONTAS_SEED.map((c) => ({
    ...c,
    id: gerarId(),
    previsto2024: 0,
    realizadoAtual: 0,
    cenario1: 0,
    cenario2: 0,
    cenario3: 0,
    observacoes: '',
  }));

type LaudoSeed = Omit<Laudo, 'id' | 'custoMin' | 'custoMax' | 'ativo'>;

const LAUDOS_SEED: LaudoSeed[] = [
  { nome: 'AVCB / CLCB', categoria: 'Segurança e Incêndio', periodicidade: 'Anual', baseLegal: 'Bombeiros SP', custoEstimado: 1800, mesVencimento: 3 },
  { nome: 'PMDE – Detecção e Alarme', categoria: 'Segurança e Incêndio', periodicidade: 'Anual', baseLegal: 'IT-43 / NBR 17240', custoEstimado: 1200, mesVencimento: 4 },
  { nome: 'Extintores e Hidrantes', categoria: 'Segurança e Incêndio', periodicidade: 'Anual', baseLegal: 'NBR 12693 / NR-23', custoEstimado: 900, mesVencimento: 2 },
  { nome: 'NR-10 – Instalações Elétricas', categoria: 'Elétrica e SPDA', periodicidade: 'Bienal', baseLegal: 'NR-10 MTE', custoEstimado: 3000, mesVencimento: 6 },
  { nome: 'SPDA', categoria: 'Elétrica e SPDA', periodicidade: 'Anual', baseLegal: 'NBR 5419', custoEstimado: 1500, mesVencimento: 9 },
  { nome: 'Termografia Elétrica', categoria: 'Elétrica e SPDA', periodicidade: 'Anual', baseLegal: 'NBR 15572', custoEstimado: 2500, mesVencimento: 7 },
  { nome: 'Laudo de Aterramento', categoria: 'Elétrica e SPDA', periodicidade: 'Bienal', baseLegal: 'NBR 5410 / 5419', custoEstimado: 1200, mesVencimento: 10 },
  { nome: 'PMOC – Ar-Condicionado', categoria: 'Ar-Condicionado', periodicidade: 'Anual', baseLegal: 'Portaria 3523/MS', custoEstimado: 1200, mesVencimento: 1 },
  { nome: 'Qualidade do Ar Interno', categoria: 'Ar-Condicionado', periodicidade: 'Anual', baseLegal: 'RE 09/2003 ANVISA', custoEstimado: 1500, mesVencimento: 6 },
  { nome: 'Inspeção de Elevadores', categoria: 'Elevadores', periodicidade: 'Anual', baseLegal: 'NR-12 + NBR 16083', custoEstimado: 0, mesVencimento: 4 },
  { nome: 'Manutenção Elevadores', categoria: 'Elevadores', periodicidade: 'Mensal', baseLegal: 'NBR 16083 / NR-12', custoEstimado: 500, mesVencimento: 1 },
  { nome: 'PAME – Manutenção Edificações', categoria: 'Estrutura e Civil', periodicidade: 'Bienal', baseLegal: 'NBR 5674', custoEstimado: 4000, mesVencimento: 1 },
  { nome: 'Laudo de Inspeção Predial', categoria: 'Estrutura e Civil', periodicidade: 'Anual', baseLegal: 'IBAPE / NBR 5674', custoEstimado: 3000, mesVencimento: 2 },
  { nome: 'Fachadas e Impermeabilização', categoria: 'Estrutura e Civil', periodicidade: 'Bienal', baseLegal: 'NBR 9575 / 5674', custoEstimado: 2500, mesVencimento: 8 },
  { nome: "Limpeza Caixas d'Água", categoria: 'Saúde e Higiene', periodicidade: 'Semestral', baseLegal: 'Portaria 2914/MS', custoEstimado: 550, mesVencimento: 1 },
  { nome: 'Controle de Legionella', categoria: 'Saúde e Higiene', periodicidade: 'Mensal', baseLegal: 'Portaria 3523/MS', custoEstimado: 900, mesVencimento: 1 },
  { nome: 'DDD – Dedetização', categoria: 'Saúde e Higiene', periodicidade: 'Trimestral', baseLegal: 'Vigilância Sanitária', custoEstimado: 800, mesVencimento: 1 },
  { nome: 'Laudo GLP / GN', categoria: 'GLP e Gás', periodicidade: 'Anual', baseLegal: 'NBR 13523 / NR-13', custoEstimado: 1200, mesVencimento: 5 },
  { nome: 'Estanqueidade de Gás', categoria: 'GLP e Gás', periodicidade: 'Bienal', baseLegal: 'NBR 13523', custoEstimado: 800, mesVencimento: 5 },
  { nome: 'DPO / LGPD', categoria: 'Legal e Compliance', periodicidade: 'Anual', baseLegal: 'Lei 13.709/18', custoEstimado: 2500, mesVencimento: 2 },
  { nome: 'PPCI', categoria: 'Legal e Compliance', periodicidade: 'Anual', baseLegal: 'NR-23', custoEstimado: 1500, mesVencimento: 3 },
  { nome: 'CIPA', categoria: 'Legal e Compliance', periodicidade: 'Anual', baseLegal: 'NR-5', custoEstimado: 700, mesVencimento: 1 },
  { nome: 'PCMSO', categoria: 'Legal e Compliance', periodicidade: 'Anual', baseLegal: 'NR-7', custoEstimado: 2000, mesVencimento: 1 },
  { nome: 'PPRA', categoria: 'Legal e Compliance', periodicidade: 'Anual', baseLegal: 'NR-9', custoEstimado: 1500, mesVencimento: 1 },
  { nome: 'Laudo de Eficiência Energética', categoria: 'Sustentabilidade', periodicidade: 'Bienal', baseLegal: 'NBR 16401', custoEstimado: 2000, mesVencimento: 6 },
  { nome: 'Qualidade da Água (Torres)', categoria: 'Sustentabilidade', periodicidade: 'Semestral', baseLegal: 'Portaria 2914/MS', custoEstimado: 800, mesVencimento: 1 },
];

export const CATEGORIAS_LAUDO = Array.from(
  new Set(LAUDOS_SEED.map((l) => l.categoria)),
);

export const criarLaudosPadrao = (): Laudo[] =>
  LAUDOS_SEED.map((l) => ({
    ...l,
    id: gerarId(),
    custoMin: Math.round(l.custoEstimado * 0.8),
    custoMax: Math.round(l.custoEstimado * 1.2),
    ativo: true,
  }));
