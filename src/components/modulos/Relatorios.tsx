import { useState } from 'react';
import { useStore } from '@/store/useStore';
import { calcularKPIs, calcularTotalPessoal } from '@/lib/calculos';
import { moedaBRL, percent } from '@/lib/formato';
import { exportarExcel } from '@/lib/excel';
import { PrintableReport } from '@/components/relatorio/PrintableReport';

type TipoRelatorio = 'sintetico' | 'analitico';

const SECOES_SINTETICO = [
  'Capa institucional',
  'Sumário executivo',
  'KPIs e benchmarks',
  'Resumo de equipes',
  'Resumo do budget (cenário ativo)',
  'Programa de laudos (totalizado)',
  'Rateio (quando aplicável)',
  'Considerações finais',
  'Metodologia RPS',
];

const SECOES_ANALITICO = [
  'Capa institucional',
  'Sumário executivo completo',
  'Dados do empreendimento (12 campos)',
  '8 KPIs detalhados',
  'Estrutura de equipes por categoria',
  'Tabela completa de cargos',
  'Budget detalhado por categoria',
  'Comparativo dos 3 cenários',
  'Fundos: reserva, contingência, inadimplência',
  'Programa anual de laudos por categoria',
  'Rateio por unidade',
  'Recomendações automáticas',
  'Metodologia RPS',
  'Anexos e assinaturas',
];

export function Relatorios() {
  const tudo = useStore();
  const exportarJSON = useStore((s) => s.exportarJSON);
  const importarJSON = useStore((s) => s.importarJSON);
  const resetarEstudo = useStore((s) => s.resetarEstudo);
  const [tipo, setTipo] = useState<TipoRelatorio>('analitico');
  const [open, setOpen] = useState(false);

  const totalPessoal = calcularTotalPessoal(tudo.cargos);
  const kpis = calcularKPIs(tudo.budgetItems, tudo.cargos, tudo.empreendimento, tudo.cenarioAtivo);

  const onImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importarJSON(String(reader.result || ''));
      alert(ok ? 'Estudo importado com sucesso!' : 'Falha ao importar — arquivo inválido.');
    };
    reader.readAsText(file);
  };

  const onExportExcel = () => {
    exportarExcel({
      budgetItems: tudo.budgetItems,
      cargos: tudo.cargos,
      laudos: tudo.laudos,
      kpis,
      totalPessoal,
      nomeArquivo: `estudo-budget-${(tudo.empreendimento.nome || 'rps').replace(/\s+/g, '_')}.xlsx`,
    });
  };

  const onReset = () => {
    if (confirm('Tem certeza? Todos os dados do estudo atual serão restaurados ao padrão.')) {
      resetarEstudo();
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold text-[#201e5a]">Relatórios & Exportação</h1>
        <p className="text-sm text-slate-500">Gere o relatório executivo, exporte e gerencie o estudo</p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h3 className="mb-3 font-semibold text-[#201e5a]">Tipo de Relatório</h3>
        <div className="grid gap-3 md:grid-cols-2">
          <RelCard
            active={tipo === 'sintetico'} onClick={() => setTipo('sintetico')}
            icon="📄" title="Sintético" desc="Visão executiva enxuta — ideal para reuniões de decisão."
            secoes={SECOES_SINTETICO}
          />
          <RelCard
            active={tipo === 'analitico'} onClick={() => setTipo('analitico')}
            icon="📊" title="Analítico" desc="Documento completo com todas as tabelas e detalhamentos."
            secoes={SECOES_ANALITICO}
          />
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h3 className="mb-3 font-semibold text-[#201e5a]">Resumo do Estudo</h3>
        <div className="grid gap-3 md:grid-cols-4">
          <Mini label="Empreendimento" v={tudo.empreendimento.nome || '—'} />
          <Mini label="Tipo" v={tudo.empreendimento.tipo} />
          <Mini label="Total Mensal" v={moedaBRL(kpis.totalMensal)} />
          <Mini label="Custo/m²" v={moedaBRL(kpis.custoM2)} />
          <Mini label="% Pessoal" v={percent(kpis.percentualPessoal)} />
          <Mini label="Total + Fundos" v={moedaBRL(kpis.totalComEncargos)} />
          <Mini label="Cargos" v={String(tudo.cargos.length)} />
          <Mini label="Laudos Ativos" v={String(tudo.laudos.filter(l => l.ativo).length)} />
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <button onClick={() => setOpen(true)} className="rounded-lg bg-[#201e5a] px-5 py-2.5 font-semibold text-white shadow hover:bg-[#0d1550]">
          📑 Abrir Relatório →
        </button>
        <button onClick={onExportExcel} className="rounded-lg bg-green-600 px-5 py-2.5 font-semibold text-white shadow hover:bg-green-700">
          📊 Exportar Excel
        </button>
        <button onClick={exportarJSON} className="rounded-lg bg-[#0077b6] px-5 py-2.5 font-semibold text-white shadow hover:bg-[#005d8f]">
          💾 Exportar JSON
        </button>
        <label className="cursor-pointer rounded-lg bg-[#02b4d7] px-5 py-2.5 font-semibold text-white shadow hover:bg-[#0095b8]">
          📂 Importar JSON
          <input type="file" accept="application/json" className="hidden" onChange={onImport} />
        </label>
        <button onClick={onReset} className="ml-auto rounded-lg bg-red-600 px-5 py-2.5 font-semibold text-white shadow hover:bg-red-700">
          ⚠ Resetar Estudo
        </button>
      </div>

      {open && <PrintableReport tipo={tipo} onClose={() => setOpen(false)} />}
    </div>
  );
}

function RelCard({ active, onClick, icon, title, desc, secoes }: { active: boolean; onClick: () => void; icon: string; title: string; desc: string; secoes: string[] }) {
  return (
    <button onClick={onClick} className="rounded-xl border p-4 text-left transition-all"
      style={{
        borderColor: active ? '#02b4d7' : '#e2e8f0',
        background: active ? 'linear-gradient(135deg,#eaf6fb,#ccebf3)' : 'white',
        boxShadow: active ? '0 4px 12px rgba(2,180,215,0.2)' : 'none',
      }}>
      <div className="flex items-start gap-3">
        <span className="text-3xl">{icon}</span>
        <div className="flex-1">
          <div className="font-bold text-[#201e5a]">{title}</div>
          <div className="mt-0.5 text-sm text-slate-600">{desc}</div>
          <ul className="mt-2 grid grid-cols-1 gap-0.5 text-xs text-slate-500">
            {secoes.map((s) => <li key={s}>• {s}</li>)}
          </ul>
        </div>
      </div>
    </button>
  );
}

function Mini({ label, v }: { label: string; v: string }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <div className="text-[10px] uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-0.5 text-sm font-semibold text-[#201e5a]">{v}</div>
    </div>
  );
}
