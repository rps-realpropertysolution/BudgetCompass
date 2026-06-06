export type TipoEmpreendimento = 'Corporativo' | 'Logístico' | 'Multifamily' | 'Misto';
export type EscalaTrabalho = '5x2' | '12x36' | '6x1';
export type IndiceReajuste = 'IGP-M' | 'IPCA' | 'Dissídio' | 'Fixo';
export type TipoDespesa = 'Contrato' | 'Avulso' | 'Tarifa' | 'CLT';
export type PeriodicidadeLaudo = 'Mensal' | 'Trimestral' | 'Semestral' | 'Anual' | 'Bienal';
export type CenarioOcupacao = 'cenario1' | 'cenario2' | 'cenario3';
export type TipoEstudo = 'novo' | 'transicao';
export type CategoriaEquipe =
  | 'Manutenção Predial'
  | 'Limpeza e Conservação'
  | 'Segurança e Portaria'
  | 'Jardinagem'
  | 'Gestão Predial e Condominial'
  | 'Síndico Profissional';
export type TipoContato = 'cliente' | 'proprietario' | 'sindico' | 'responsavel' | 'outro';

export interface Contato {
  id: string;
  tipo: TipoContato;
  nome: string;
  celular: string;
  email: string;
  empresa: string;
  cargo: string;
}

export interface Empreendimento {
  nome: string;
  endereco: string;
  tipo: TipoEmpreendimento;
  tipoEstudo: TipoEstudo;
  proprietario: string;
  sindico: string;
  responsavelTecnico: string;
  dataEstudo: string;
  quantidadeUnidades: number;
  areaTotal: number;
  areaConstruida: number;
  areaComum: number;
  areaVerde: number;
  quantidadeTorres: number;
  quantidadeElevadores: number;
  quantidadeAcessos: number;
  quantidadeGaragens: number;
  usuariosDia: number;
  operacao24h: boolean;
  percentualOcupacaoAtual: number;
  ehCondominio: boolean;
  ehSubcondominio: boolean;
  ehAssociacao: boolean;
  ehMall: boolean;
  observacoes: string;
}

export interface Cargo {
  id: string;
  categoria: CategoriaEquipe;
  funcao: string;
  escala: EscalaTrabalho;
  salarioBase: number;
  quantidade: number;
  encargos: number;
  beneficios: number;
  outrosCustos: number;
}

export interface BudgetItem {
  id: string;
  conta: string;
  descricao: string;
  tipo: TipoDespesa;
  categoria: string;
  previsto2024: number;
  realizadoAtual: number;
  cenario1: number;
  cenario2: number;
  cenario3: number;
  indiceReajuste: IndiceReajuste;
  observacoes: string;
}

export interface Laudo {
  id: string;
  nome: string;
  categoria: string;
  periodicidade: PeriodicidadeLaudo;
  baseLegal: string;
  custoMin: number;
  custoMax: number;
  custoEstimado: number;
  mesVencimento: number;
  ativo: boolean;
}

export interface UnidadeRateio {
  id: string;
  identificacao: string;
  torre: string;
  bloco: string;
  andar: string;
  tipo: string;
  fracaoIdeal: number;
}

export type CategoriaDocumento =
  | 'projetos'
  | 'convencao'
  | 'quadro_areas'
  | 'checklist_campo'
  | 'outros';

export interface DocumentoEmpreendimento {
  id: string;
  nome: string;
  categoria: CategoriaDocumento;
  mimeType: string;
  tamanho: number;
  dataUpload: string;
  observacoes: string;
  /** Base64 (sem prefixo data:) — armazenamento local */
  conteudoBase64?: string;
  /** Texto extraído manualmente para enriquecer a análise da IA */
  conteudoTexto?: string;
}

export interface AnaliseIADocumentos {
  geradoEm: string;
  modelo: string;
  conteudoMarkdown: string;
}

export interface EstudoCompleto {
  versao: string;
  dataSalvamento: string;
  empreendimento: Empreendimento;
  cargos: Cargo[];
  budgetItems: BudgetItem[];
  laudos: Laudo[];
  cenarioAtivo: CenarioOcupacao;
  igpm: number;
  ipca: number;
  dissidio: number;
  contatos: Contato[];
  unidadesRateio: UnidadeRateio[];
  documentos?: DocumentoEmpreendimento[];
  analiseIA?: AnaliseIADocumentos | null;
}

export interface EstudoSalvo {
  id: string;
  nome: string;
  tipo: TipoEmpreendimento;
  tipoEstudo: TipoEstudo;
  dataEstudo: string;
  dataSalvamento: string;
  resumo: { totalMensal: number; headcount: number; areaTotal: number };
  snapshot: EstudoCompleto;
}

export interface KPIs {
  totalMensal: number;
  custoUnidade: number;
  custoM2: number;
  percentualPessoal: number;
  fundoReserva: number;
  fundoContingencia: number;
  inadimplencia: number;
  totalComEncargos: number;
}
