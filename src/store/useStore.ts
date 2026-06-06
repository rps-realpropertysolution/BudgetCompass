import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type {
  AnaliseIADocumentos,
  BudgetItem,
  Cargo,
  CategoriaEquipe,
  CenarioOcupacao,
  Contato,
  DocumentoEmpreendimento,
  Empreendimento,
  EstudoCompleto,
  EstudoSalvo,
  Laudo,
  TipoEmpreendimento,
  UnidadeRateio,
} from '@/types/budget';
import {
  CARGOS_PADRAO,
  ENCARGOS_PADRAO,
  INDICES_REAJUSTE_PADRAO,
  criarBudgetPadrao,
  criarCargosPadrao,
  criarLaudosPadrao,
} from '@/lib/constantes';
import { calcularTotalPessoal } from '@/lib/calculos';
import { gerarId, hojeISO } from '@/lib/formato';

const STORAGE_KEY = 'budget_rps_v1';
const SAVED_KEY = 'budget_rps_estudos_v1';
const VERSAO = '2.0';

const empreendimentoInicial = (): Empreendimento => ({
  nome: '',
  endereco: '',
  tipo: 'Multifamily',
  tipoEstudo: 'novo',
  proprietario: '',
  sindico: '',
  responsavelTecnico: '',
  dataEstudo: hojeISO(),
  quantidadeUnidades: 0,
  areaTotal: 0,
  areaConstruida: 0,
  areaComum: 0,
  areaVerde: 0,
  quantidadeTorres: 1,
  quantidadeElevadores: 0,
  quantidadeAcessos: 1,
  quantidadeGaragens: 0,
  usuariosDia: 0,
  operacao24h: true,
  percentualOcupacaoAtual: 100,
  ehCondominio: true,
  ehSubcondominio: false,
  ehAssociacao: false,
  ehMall: false,
  observacoes: '',
});

interface State {
  abaAtiva: number;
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
  estudosSalvos: EstudoSalvo[];
  documentos: DocumentoEmpreendimento[];
  analiseIA: AnaliseIADocumentos | null;

  setAbaAtiva: (n: number) => void;
  setEmpreendimento: (p: Partial<Empreendimento>) => void;

  addCargo: (categoria?: CategoriaEquipe) => void;
  updateCargo: (id: string, patch: Partial<Cargo>) => void;
  removeCargo: (id: string) => void;
  aplicarSugestao: (cargos: Omit<Cargo, 'id'>[]) => void;

  updateBudgetItem: (id: string, patch: Partial<BudgetItem>) => void;
  addBudgetItem: () => void;
  removeBudgetItem: (id: string) => void;

  updateLaudo: (id: string, patch: Partial<Laudo>) => void;
  addLaudo: () => void;
  removeLaudo: (id: string) => void;

  setCenarioAtivo: (c: CenarioOcupacao) => void;
  setIndice: (k: 'igpm' | 'ipca' | 'dissidio', v: number) => void;

  addContato: () => void;
  updateContato: (id: string, patch: Partial<Contato>) => void;
  removeContato: (id: string) => void;

  addUnidadeRateio: () => void;
  updateUnidadeRateio: (id: string, patch: Partial<UnidadeRateio>) => void;
  removeUnidadeRateio: (id: string) => void;
  aplicarUnidades: (us: UnidadeRateio[]) => void;

  addDocumento: (doc: Omit<DocumentoEmpreendimento, 'id' | 'dataUpload'>) => void;
  updateDocumento: (id: string, patch: Partial<DocumentoEmpreendimento>) => void;
  removeDocumento: (id: string) => void;
  setAnaliseIA: (a: AnaliseIADocumentos | null) => void;

  salvarEstudo: () => void;
  carregarEstudo: (id: string) => void;
  excluirEstudo: (id: string) => void;

  exportarJSON: () => void;
  importarJSON: (json: string) => boolean;
  resetarEstudo: () => void;

  hydrate: () => void;
}

const estadoInicial = () => ({
  empreendimento: empreendimentoInicial(),
  cargos: criarCargosPadrao(),
  budgetItems: criarBudgetPadrao(),
  laudos: criarLaudosPadrao(),
  cenarioAtivo: 'cenario3' as CenarioOcupacao,
  igpm: INDICES_REAJUSTE_PADRAO.igpm,
  ipca: INDICES_REAJUSTE_PADRAO.ipca,
  dissidio: INDICES_REAJUSTE_PADRAO.dissidio,
  contatos: [] as Contato[],
  unidadesRateio: [] as UnidadeRateio[],
  documentos: [] as DocumentoEmpreendimento[],
  analiseIA: null as AnaliseIADocumentos | null,
});

export const useStore = create<State>()(
  subscribeWithSelector((set, get) => ({
    abaAtiva: 0,
    ...estadoInicial(),
    estudosSalvos: [],

    setAbaAtiva: (n) => set({ abaAtiva: n }),
    setEmpreendimento: (p) =>
      set((s) => ({ empreendimento: { ...s.empreendimento, ...p } })),

    addCargo: (categoria = 'Gestão Predial e Condominial') =>
      set((s) => ({
        cargos: [
          ...s.cargos,
          {
            id: gerarId(),
            categoria,
            funcao: 'Novo cargo',
            escala: '5x2',
            salarioBase: 0,
            quantidade: 1,
            encargos: ENCARGOS_PADRAO,
            beneficios: 0,
            outrosCustos: 0,
          },
        ],
      })),
    updateCargo: (id, patch) =>
      set((s) => ({
        cargos: s.cargos.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      })),
    removeCargo: (id) =>
      set((s) => ({ cargos: s.cargos.filter((c) => c.id !== id) })),
    aplicarSugestao: (cs) =>
      set({ cargos: cs.map((c) => ({ ...c, id: gerarId() })) }),

    updateBudgetItem: (id, patch) =>
      set((s) => ({
        budgetItems: s.budgetItems.map((b) =>
          b.id === id ? { ...b, ...patch } : b,
        ),
      })),
    addBudgetItem: () =>
      set((s) => ({
        budgetItems: [
          ...s.budgetItems,
          {
            id: gerarId(),
            conta: '000',
            descricao: 'Nova despesa',
            tipo: 'Avulso',
            categoria: 'Despesas Gerais',
            previsto2024: 0,
            realizadoAtual: 0,
            cenario1: 0,
            cenario2: 0,
            cenario3: 0,
            indiceReajuste: 'IPCA',
            observacoes: '',
          },
        ],
      })),
    removeBudgetItem: (id) =>
      set((s) => ({
        budgetItems: s.budgetItems.filter((b) => b.id !== id || b.conta === '605'),
      })),

    updateLaudo: (id, patch) =>
      set((s) => ({
        laudos: s.laudos.map((l) => (l.id === id ? { ...l, ...patch } : l)),
      })),
    addLaudo: () =>
      set((s) => ({
        laudos: [
          ...s.laudos,
          {
            id: gerarId(),
            nome: 'Novo Laudo',
            categoria: 'Outros',
            periodicidade: 'Anual',
            baseLegal: '',
            custoMin: 0,
            custoMax: 0,
            custoEstimado: 0,
            mesVencimento: 1,
            ativo: true,
          },
        ],
      })),
    removeLaudo: (id) =>
      set((s) => ({ laudos: s.laudos.filter((l) => l.id !== id) })),

    setCenarioAtivo: (c) => set({ cenarioAtivo: c }),
    setIndice: (k, v) => set({ [k]: v } as Pick<State, 'igpm'>),

    addContato: () =>
      set((s) => ({
        contatos: [
          ...s.contatos,
          {
            id: gerarId(),
            tipo: 'cliente',
            nome: '',
            celular: '',
            email: '',
            empresa: '',
            cargo: '',
          },
        ],
      })),
    updateContato: (id, patch) =>
      set((s) => ({
        contatos: s.contatos.map((c) =>
          c.id === id ? { ...c, ...patch } : c,
        ),
      })),
    removeContato: (id) =>
      set((s) => ({ contatos: s.contatos.filter((c) => c.id !== id) })),

    addUnidadeRateio: () =>
      set((s) => ({
        unidadesRateio: [
          ...s.unidadesRateio,
          {
            id: gerarId(),
            identificacao: `Unid ${s.unidadesRateio.length + 1}`,
            torre: '1',
            bloco: '',
            andar: '1',
            tipo: 'Padrão',
            fracaoIdeal: 0,
          },
        ],
      })),
    updateUnidadeRateio: (id, patch) =>
      set((s) => ({
        unidadesRateio: s.unidadesRateio.map((u) =>
          u.id === id ? { ...u, ...patch } : u,
        ),
      })),
    removeUnidadeRateio: (id) =>
      set((s) => ({
        unidadesRateio: s.unidadesRateio.filter((u) => u.id !== id),
      })),
    aplicarUnidades: (us) => set({ unidadesRateio: us }),

    addDocumento: (doc) =>
      set((s) => ({
        documentos: [
          ...s.documentos,
          { ...doc, id: gerarId(), dataUpload: new Date().toISOString() },
        ],
      })),
    updateDocumento: (id, patch) =>
      set((s) => ({
        documentos: s.documentos.map((d) =>
          d.id === id ? { ...d, ...patch } : d,
        ),
      })),
    removeDocumento: (id) =>
      set((s) => ({ documentos: s.documentos.filter((d) => d.id !== id) })),
    setAnaliseIA: (a) => set({ analiseIA: a }),

    salvarEstudo: () => {
      const s = get();
      const snapshot: EstudoCompleto = {
        versao: VERSAO,
        dataSalvamento: new Date().toISOString(),
        empreendimento: s.empreendimento,
        cargos: s.cargos,
        budgetItems: s.budgetItems,
        laudos: s.laudos,
        cenarioAtivo: s.cenarioAtivo,
        igpm: s.igpm,
        ipca: s.ipca,
        dissidio: s.dissidio,
        contatos: s.contatos,
        unidadesRateio: s.unidadesRateio,
        documentos: s.documentos,
        analiseIA: s.analiseIA,
      };
      const totalPessoal = calcularTotalPessoal(s.cargos);
      const totalItens = s.budgetItems
        .filter((b) => b.conta !== '605')
        .reduce((a, b) => a + (b[s.cenarioAtivo] || 0), 0);
      const novo: EstudoSalvo = {
        id: gerarId(),
        nome: s.empreendimento.nome || 'Estudo sem nome',
        tipo: s.empreendimento.tipo,
        tipoEstudo: s.empreendimento.tipoEstudo,
        dataEstudo: s.empreendimento.dataEstudo,
        dataSalvamento: new Date().toISOString(),
        resumo: {
          totalMensal: totalItens + totalPessoal,
          headcount: s.cargos.reduce(
            (a, c) =>
              a + c.quantidade * (c.escala === '12x36' ? 2 : 1),
            0,
          ),
          areaTotal: s.empreendimento.areaTotal,
        },
        snapshot,
      };
      const lista = [novo, ...s.estudosSalvos];
      set({ estudosSalvos: lista });
      if (typeof window !== 'undefined')
        localStorage.setItem(SAVED_KEY, JSON.stringify(lista));
    },
    carregarEstudo: (id) => {
      const e = get().estudosSalvos.find((x) => x.id === id);
      if (!e) return;
      const sn = e.snapshot;
      set({
        empreendimento: sn.empreendimento,
        cargos: sn.cargos,
        budgetItems: sn.budgetItems,
        laudos: sn.laudos,
        cenarioAtivo: sn.cenarioAtivo,
        igpm: sn.igpm,
        ipca: sn.ipca,
        dissidio: sn.dissidio,
        contatos: sn.contatos || [],
        unidadesRateio: sn.unidadesRateio || [],
        documentos: sn.documentos || [],
        analiseIA: sn.analiseIA || null,
      });
    },
    excluirEstudo: (id) => {
      const lista = get().estudosSalvos.filter((e) => e.id !== id);
      set({ estudosSalvos: lista });
      if (typeof window !== 'undefined')
        localStorage.setItem(SAVED_KEY, JSON.stringify(lista));
    },

    exportarJSON: () => {
      const s = get();
      const data: EstudoCompleto = {
        versao: VERSAO,
        dataSalvamento: new Date().toISOString(),
        empreendimento: s.empreendimento,
        cargos: s.cargos,
        budgetItems: s.budgetItems,
        laudos: s.laudos,
        cenarioAtivo: s.cenarioAtivo,
        igpm: s.igpm,
        ipca: s.ipca,
        dissidio: s.dissidio,
        contatos: s.contatos,
        unidadesRateio: s.unidadesRateio,
        documentos: s.documentos,
        analiseIA: s.analiseIA,
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `estudo-budget-${(s.empreendimento.nome || 'rps').replace(/\s+/g, '_')}.json`;
      a.click();
      URL.revokeObjectURL(url);
    },
    importarJSON: (json) => {
      try {
        const d = JSON.parse(json) as Partial<EstudoCompleto>;
        if (!d.empreendimento || !Array.isArray(d.cargos)) return false;
        set({
          empreendimento: { ...empreendimentoInicial(), ...d.empreendimento },
          cargos: d.cargos,
          budgetItems: d.budgetItems || criarBudgetPadrao(),
          laudos: d.laudos || criarLaudosPadrao(),
          cenarioAtivo: d.cenarioAtivo || 'cenario3',
          igpm: d.igpm ?? INDICES_REAJUSTE_PADRAO.igpm,
          ipca: d.ipca ?? INDICES_REAJUSTE_PADRAO.ipca,
          dissidio: d.dissidio ?? INDICES_REAJUSTE_PADRAO.dissidio,
          contatos: d.contatos || [],
          unidadesRateio: d.unidadesRateio || [],
          documentos: d.documentos || [],
          analiseIA: d.analiseIA || null,
        });
        return true;
      } catch {
        return false;
      }
    },
    resetarEstudo: () => set({ ...estadoInicial() }),

    hydrate: () => {
      if (typeof window === 'undefined') return;
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const d = JSON.parse(raw) as Partial<EstudoCompleto>;
          if (d.empreendimento) {
            set({
              empreendimento: { ...empreendimentoInicial(), ...d.empreendimento },
              cargos: d.cargos || criarCargosPadrao(),
              budgetItems: d.budgetItems || criarBudgetPadrao(),
              laudos: d.laudos || criarLaudosPadrao(),
              cenarioAtivo: d.cenarioAtivo || 'cenario3',
              igpm: d.igpm ?? INDICES_REAJUSTE_PADRAO.igpm,
              ipca: d.ipca ?? INDICES_REAJUSTE_PADRAO.ipca,
              dissidio: d.dissidio ?? INDICES_REAJUSTE_PADRAO.dissidio,
              contatos: d.contatos || [],
              unidadesRateio: d.unidadesRateio || [],
              documentos: d.documentos || [],
              analiseIA: d.analiseIA || null,
            });
          }
        }
        const savedRaw = localStorage.getItem(SAVED_KEY);
        if (savedRaw) {
          const arr = JSON.parse(savedRaw) as EstudoSalvo[];
          if (Array.isArray(arr)) set({ estudosSalvos: arr });
        }
      } catch {
        // ignore
      }
    },
  })),
);

// Auto-save (client-side only)
if (typeof window !== 'undefined') {
  useStore.subscribe(
    (s) => ({
      empreendimento: s.empreendimento,
      cargos: s.cargos,
      budgetItems: s.budgetItems,
      laudos: s.laudos,
      cenarioAtivo: s.cenarioAtivo,
      igpm: s.igpm,
      ipca: s.ipca,
      dissidio: s.dissidio,
      contatos: s.contatos,
      unidadesRateio: s.unidadesRateio,
      documentos: s.documentos,
      analiseIA: s.analiseIA,
    }),
    (slice) => {
      try {
        const payload: EstudoCompleto = {
          versao: VERSAO,
          dataSalvamento: new Date().toISOString(),
          ...slice,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch {
        // ignore quota errors
      }
    },
    {
      equalityFn: (a, b) =>
        a.empreendimento === b.empreendimento &&
        a.cargos === b.cargos &&
        a.budgetItems === b.budgetItems &&
        a.laudos === b.laudos &&
        a.cenarioAtivo === b.cenarioAtivo &&
        a.igpm === b.igpm &&
        a.ipca === b.ipca &&
        a.dissidio === b.dissidio &&
        a.contatos === b.contatos &&
        a.unidadesRateio === b.unidadesRateio &&
        a.documentos === b.documentos &&
        a.analiseIA === b.analiseIA,
    },
  );
}

export const tipoEmpreendimentoOptions: TipoEmpreendimento[] = [
  'Corporativo',
  'Logístico',
  'Multifamily',
  'Misto',
];

export { CARGOS_PADRAO };
