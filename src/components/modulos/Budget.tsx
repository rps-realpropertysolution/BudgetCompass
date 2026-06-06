import { Fragment } from 'react';
import { useStore } from '@/store/useStore';
import { CATEGORIAS_BUDGET } from '@/lib/constantes';
import { calcularKPIs, calcularTotalPessoal } from '@/lib/calculos';
import { moedaBRL, percent } from '@/lib/formato';
import { NumberInput, TextInput } from '@/components/common/Inputs';
import { exportarConsolidadoExcel } from '@/lib/excel';
import type { CenarioOcupacao, IndiceReajuste, TipoDespesa, BudgetItem } from '@/types/budget';
import { useState } from 'react';
import { FileSpreadsheet, FileText, Pencil, LayoutGrid } from 'lucide-react';

const TIPOS: TipoDespesa[] = ['Contrato', 'Avulso', 'Tarifa', 'CLT'];
const INDICES: IndiceReajuste[] = ['IGP-M', 'IPCA', 'Dissídio', 'Fixo'];

const TIPO_COR: Record<TipoDespesa, string> = {
  Contrato: '#0077b6',
  Avulso: '#d97706',
  Tarifa: '#15803d',
  CLT: '#7c3aed',
};

const CENARIOS: { id: CenarioOcupacao; label: string }[] = [
  { id: 'cenario1', label: 'Cenário 1' },
  { id: 'cenario2', label: 'Cenário 2' },
  { id: 'cenario3', label: 'Cenário 3' },
];

type ViewMode = 'edicao' | 'consolidado';

function valorConsolidado(
  item: BudgetItem,
  totalPessoal: number,
  key: 'previsto2024' | 'realizadoAtual' | 'cenario1' | 'cenario2' | 'cenario3',
) {
  return item.conta === '605' ? totalPessoal : (item[key] || 0);
}

function calcularTotaisConsolidados(items: BudgetItem[], totalPessoal: number) {
  return items.reduce(
    (acc, item) => {
      acc.previsto += valorConsolidado(item, totalPessoal, 'previsto2024');
      acc.realizado += valorConsolidado(item, totalPessoal, 'realizadoAtual');
      acc.cenario1 += valorConsolidado(item, totalPessoal, 'cenario1');
      acc.cenario2 += valorConsolidado(item, totalPessoal, 'cenario2');
      acc.cenario3 += valorConsolidado(item, totalPessoal, 'cenario3');
      return acc;
    },
    { previsto: 0, realizado: 0, cenario1: 0, cenario2: 0, cenario3: 0 },
  );
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function gerarHtmlRelatorioConsolidado({
  items,
  totalPessoal,
  empNome,
}: {
  items: BudgetItem[];
  totalPessoal: number;
  empNome: string;
}) {
  const totais = calcularTotaisConsolidados(items, totalPessoal);
  const hoje = new Date().toLocaleDateString('pt-BR');

  const linhas = CATEGORIAS_BUDGET.map((cat) => {
    const lista = items.filter((item) => item.categoria === cat);
    if (!lista.length) return '';

    const subtotal = lista.reduce(
      (acc, item) => {
        acc.previsto += valorConsolidado(item, totalPessoal, 'previsto2024');
        acc.realizado += valorConsolidado(item, totalPessoal, 'realizadoAtual');
        acc.cenario1 += valorConsolidado(item, totalPessoal, 'cenario1');
        acc.cenario2 += valorConsolidado(item, totalPessoal, 'cenario2');
        acc.cenario3 += valorConsolidado(item, totalPessoal, 'cenario3');
        return acc;
      },
      { previsto: 0, realizado: 0, cenario1: 0, cenario2: 0, cenario3: 0 },
    );

    const rows = lista.map((item, index) => {
      const previsto = valorConsolidado(item, totalPessoal, 'previsto2024');
      const realizado = valorConsolidado(item, totalPessoal, 'realizadoAtual');
      const cenario1 = valorConsolidado(item, totalPessoal, 'cenario1');
      const cenario2 = valorConsolidado(item, totalPessoal, 'cenario2');
      const cenario3 = valorConsolidado(item, totalPessoal, 'cenario3');

      return `
        <tr class="${index % 2 ? 'zebra' : ''}">
          <td class="mono center">${escapeHtml(item.conta)}</td>
          <td>${escapeHtml(item.descricao)}</td>
          <td class="center"><span class="badge" style="background:${TIPO_COR[item.tipo] || '#0d1550'}">${escapeHtml(item.tipo)}</span></td>
          <td class="num">${moedaBRL(previsto)}</td>
          <td class="num">${moedaBRL(realizado)}</td>
          <td class="num">${moedaBRL(cenario1)}</td>
          <td class="num">${moedaBRL(cenario2)}</td>
          <td class="num">${moedaBRL(cenario3)}</td>
        </tr>`;
    }).join('');

    return `
      <tbody>
        <tr class="category-row"><td colspan="8">${escapeHtml(cat)}</td></tr>
        ${rows}
        <tr class="subtotal-row">
          <td></td>
          <td>Subtotal ${escapeHtml(cat)}</td>
          <td></td>
          <td class="num">${moedaBRL(subtotal.previsto)}</td>
          <td class="num">${moedaBRL(subtotal.realizado)}</td>
          <td class="num">${moedaBRL(subtotal.cenario1)}</td>
          <td class="num">${moedaBRL(subtotal.cenario2)}</td>
          <td class="num">${moedaBRL(subtotal.cenario3)}</td>
        </tr>
      </tbody>`;
  }).join('');

  return `<!doctype html>
  <html lang="pt-BR">
    <head>
      <meta charset="utf-8" />
      <title>Budget Consolidado</title>
      <style>
        @page { size: A4 landscape; margin: 10mm; }
        * { box-sizing: border-box; }
        html, body { margin: 0; padding: 0; font-family: Arial, Helvetica, sans-serif; color: #0f172a; background: #ffffff; }
        body { padding: 0; }
        .sheet { width: 100%; }
        .hero {
          background: linear-gradient(135deg, #0d1550 0%, #201e5a 52%, #0a4578 100%);
          color: #ffffff;
          border-radius: 16px;
          overflow: hidden;
          margin-bottom: 18px;
          box-shadow: 0 14px 40px -24px rgba(13, 21, 80, 0.45);
        }
        .hero-top { height: 6px; background: #02b4d7; }
        .hero-content { padding: 22px 26px 18px; }
        .eyebrow { font-size: 10px; font-weight: 700; letter-spacing: 0.24em; text-transform: uppercase; color: #e4a82c; }
        h1 { margin: 8px 0 6px; font-size: 26px; line-height: 1.15; }
        .sub { font-size: 12px; color: #ccebf3; }
        .meta { margin-top: 8px; font-size: 11px; color: #97d8e8; }
        .kpis { display: table; width: 100%; table-layout: fixed; border-spacing: 10px 0; margin: 0 -10px 16px; }
        .kpi { display: table-cell; border: 1px solid #dbe5ef; border-top-width: 4px; border-radius: 14px; padding: 12px 14px; background: #ffffff; }
        .kpi-label { font-size: 10px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #64748b; }
        .kpi-value { margin-top: 6px; font-size: 17px; font-weight: 700; color: #0d1550; }
        table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 10px; }
        thead { display: table-header-group; }
        tfoot { display: table-footer-group; }
        th, td { padding: 8px 10px; border-bottom: 1px solid #e2e8f0; vertical-align: middle; }
        th { background: #0d1550; color: #ffffff; font-size: 10px; text-transform: uppercase; letter-spacing: 0.06em; }
        .w-conta { width: 8%; }
        .w-desc { width: 28%; }
        .w-tipo { width: 11%; }
        .w-valor { width: 10.6%; }
        .category-row td { background: #f1f7fb; color: #0d1550; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; border-top: 1px solid #bfe8f1; }
        .subtotal-row td { background: #eaf6fb; color: #0d1550; font-weight: 700; border-top: 1px solid #97d8e8; }
        .total-row td { background: #201e5a; color: #ffffff; font-weight: 700; border-bottom: none; }
        .zebra td { background: #f8fafc; }
        .center { text-align: center; }
        .num { text-align: right; white-space: nowrap; }
        .mono { font-family: 'Courier New', monospace; }
        .badge { display: inline-block; min-width: 68px; padding: 4px 8px; border-radius: 999px; color: #ffffff; font-size: 9px; font-weight: 700; text-transform: uppercase; }
        .note { margin-top: 12px; font-size: 10px; color: #64748b; }
        tr { page-break-inside: avoid; }
      </style>
    </head>
    <body>
      <div class="sheet">
        <section class="hero">
          <div class="hero-top"></div>
          <div class="hero-content">
            <div class="eyebrow">RPS Global · Budget System</div>
            <h1>Cenários Consolidados — Versão Cliente</h1>
            <div class="sub">Comparativo executivo para envio final ao cliente.</div>
            <div class="meta">${escapeHtml(empNome || 'Empreendimento')} · Emitido em ${hoje}</div>
          </div>
        </section>

        <section class="kpis">
          <div class="kpi" style="border-top-color:#64748b"><div class="kpi-label">Previsto</div><div class="kpi-value">${moedaBRL(totais.previsto)}</div></div>
          <div class="kpi" style="border-top-color:#0f766e"><div class="kpi-label">Realizado</div><div class="kpi-value">${moedaBRL(totais.realizado)}</div></div>
          <div class="kpi" style="border-top-color:#0077b6"><div class="kpi-label">Cenário 1</div><div class="kpi-value">${moedaBRL(totais.cenario1)}</div></div>
          <div class="kpi" style="border-top-color:#0d1550"><div class="kpi-label">Cenário 2</div><div class="kpi-value">${moedaBRL(totais.cenario2)}</div></div>
          <div class="kpi" style="border-top-color:#7c3aed"><div class="kpi-label">Cenário 3</div><div class="kpi-value">${moedaBRL(totais.cenario3)}</div></div>
        </section>

        <table>
          <thead>
            <tr>
              <th class="w-conta">Conta</th>
              <th class="w-desc">Descrição</th>
              <th class="w-tipo">Tipo</th>
              <th class="w-valor">Previsto</th>
              <th class="w-valor">Realizado</th>
              <th class="w-valor">Cenário 1</th>
              <th class="w-valor">Cenário 2</th>
              <th class="w-valor">Cenário 3</th>
            </tr>
          </thead>
          ${linhas}
          <tfoot>
            <tr class="total-row">
              <td></td>
              <td>Total Geral</td>
              <td></td>
              <td class="num">${moedaBRL(totais.previsto)}</td>
              <td class="num">${moedaBRL(totais.realizado)}</td>
              <td class="num">${moedaBRL(totais.cenario1)}</td>
              <td class="num">${moedaBRL(totais.cenario2)}</td>
              <td class="num">${moedaBRL(totais.cenario3)}</td>
            </tr>
          </tfoot>
        </table>

        <div class="note">Documento gerado automaticamente pelo RPS Budget System. Para salvar em PDF, utilize a opção “Salvar como PDF” na janela de impressão.</div>
      </div>
    </body>
  </html>`;
}

export function Budget() {
  const items = useStore((s) => s.budgetItems);
  const updateItem = useStore((s) => s.updateBudgetItem);
  const addItem = useStore((s) => s.addBudgetItem);
  const removeItem = useStore((s) => s.removeBudgetItem);
  const cenarioAtivo = useStore((s) => s.cenarioAtivo);
  const setCenarioAtivo = useStore((s) => s.setCenarioAtivo);
  const cargos = useStore((s) => s.cargos);
  const emp = useStore((s) => s.empreendimento);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [view, setView] = useState<ViewMode>('edicao');

  const totalPessoal = calcularTotalPessoal(cargos);
  const kpis = calcularKPIs(items, cargos, emp, cenarioAtivo);

  const [exporting, setExporting] = useState<'pdf' | 'excel' | null>(null);

  const baixarExcel = async () => {
    const safe = (emp.nome || 'Empreendimento').replace(/[^\w\-]+/g, '_');
    try {
      setExporting('excel');
      await exportarConsolidadoExcel({
        budgetItems: items,
        totalPessoal,
        categorias: CATEGORIAS_BUDGET as unknown as readonly string[],
        empNome: emp.nome,
        empTipo: emp.tipo,
        dataEstudo: emp.dataEstudo,
        nomeArquivo: `Budget_Consolidado_${safe}.xlsx`,
      });
    } catch (e) {
      console.error(e);
      alert('Falha ao gerar Excel. Veja o console.');
    } finally {
      setExporting(null);
    }
  };

  const baixarPdf = async () => {
    try {
      setExporting('pdf');
      const iframe = document.createElement('iframe');
      iframe.setAttribute('aria-hidden', 'true');
      Object.assign(iframe.style, {
        position: 'fixed',
        right: '0',
        bottom: '0',
        width: '0',
        height: '0',
        border: '0',
        opacity: '0',
        pointerEvents: 'none',
      });

      document.body.appendChild(iframe);
      const doc = iframe.contentDocument;
      if (!doc) throw new Error('Não foi possível abrir o relatório para impressão.');

      doc.open();
      doc.write(gerarHtmlRelatorioConsolidado({ items, totalPessoal, empNome: emp.nome }));
      doc.close();

      await new Promise((resolve) => window.setTimeout(resolve, 120));

      const frameWindow = iframe.contentWindow;
      if (!frameWindow) throw new Error('Janela de impressão indisponível.');

      let finished = false;
      const cleanup = () => {
        if (finished) return;
        finished = true;
        iframe.remove();
        setExporting(null);
      };

      frameWindow.addEventListener('afterprint', cleanup, { once: true });
      frameWindow.focus();
      frameWindow.print();
      window.setTimeout(cleanup, 1500);
    } catch (e) {
      console.error(e);
      setExporting(null);
      alert('Falha ao gerar PDF. Veja o console.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-4 no-print">
        <h1 className="text-2xl font-bold text-[#201e5a]">Budget</h1>
        <p className="text-sm text-slate-500">Plano de contas por categoria · 3 cenários de ocupação</p>
      </div>

      {/* Toggle de visualização */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 shadow-sm">
          <button
            onClick={() => setView('edicao')}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-1.5 text-sm font-semibold transition-all ${
              view === 'edicao' ? 'bg-[#201e5a] text-white shadow' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Pencil size={14} /> Edição por Cenário
          </button>
          <button
            onClick={() => setView('consolidado')}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-1.5 text-sm font-semibold transition-all ${
              view === 'consolidado' ? 'bg-[#201e5a] text-white shadow' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <LayoutGrid size={14} /> Cenários Consolidados
          </button>
        </div>

        {view === 'consolidado' && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={baixarExcel}
              disabled={exporting !== null}
              className="inline-flex items-center gap-2 rounded-lg bg-[#15803d] px-3 py-2 text-sm font-semibold text-white shadow hover:bg-[#0f6230] disabled:opacity-60"
            >
              <FileSpreadsheet size={16} /> {exporting === 'excel' ? 'Gerando…' : 'Baixar Excel'}
            </button>
            <button
              onClick={baixarPdf}
              disabled={exporting !== null}
              className="inline-flex items-center gap-2 rounded-lg bg-[#b91c1c] px-3 py-2 text-sm font-semibold text-white shadow hover:bg-[#991b1b] disabled:opacity-60"
            >
              <FileText size={16} /> {exporting === 'pdf' ? 'Gerando…' : 'Imprimir / Salvar PDF'}
            </button>
          </div>
        )}
      </div>

      {view === 'edicao' ? (
        <EdicaoView
          items={items}
          cenarioAtivo={cenarioAtivo}
          setCenarioAtivo={setCenarioAtivo}
          totalPessoal={totalPessoal}
          kpis={kpis}
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          updateItem={updateItem}
          removeItem={removeItem}
          addItem={addItem}
        />
      ) : (
        <ConsolidadoView items={items} totalPessoal={totalPessoal} empNome={emp.nome} />
      )}
    </div>
  );
}

// ===== Edição (mantém a UI original com largura corrigida na Descrição) =====
function EdicaoView({
  items, cenarioAtivo, setCenarioAtivo, totalPessoal, kpis, collapsed, setCollapsed, updateItem, removeItem, addItem,
}: {
  items: BudgetItem[];
  cenarioAtivo: CenarioOcupacao;
  setCenarioAtivo: (c: CenarioOcupacao) => void;
  totalPessoal: number;
  kpis: ReturnType<typeof calcularKPIs>;
  collapsed: Record<string, boolean>;
  setCollapsed: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  updateItem: (id: string, patch: Partial<BudgetItem>) => void;
  removeItem: (id: string) => void;
  addItem: () => void;
}) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-slate-600">Cenário ativo:</span>
        {CENARIOS.map((c) => (
          <button
            key={c.id}
            onClick={() => setCenarioAtivo(c.id)}
            className="rounded-lg px-3 py-1.5 text-sm font-semibold transition-all"
            style={{
              background: cenarioAtivo === c.id ? '#201e5a' : 'white',
              color: cenarioAtivo === c.id ? 'white' : '#201e5a',
              border: '1px solid #201e5a',
            }}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-4 mt-5">
        <KCard label="Total Mensal" value={moedaBRL(kpis.totalMensal)} />
        <KCard label="Fundo de Reserva (5%)" value={moedaBRL(kpis.fundoReserva)} />
        <KCard label="Contingência (5%)" value={moedaBRL(kpis.fundoContingencia)} />
        <KCard label="Inadimplência (3%)" value={moedaBRL(kpis.inadimplencia)} />
      </div>

      {CATEGORIAS_BUDGET.map((cat) => {
        const lista = items.filter((i) => i.categoria === cat);
        if (lista.length === 0) return null;
        const isOpen = !collapsed[cat];
        const totalCat = lista.reduce(
          (a, i) => a + (i.conta === '605' ? totalPessoal : (i[cenarioAtivo] || 0)),
          0,
        );
        return (
          <section key={cat} className="overflow-hidden rounded-xl border border-slate-200 bg-white mt-5">
            <button
              onClick={() => setCollapsed((p) => ({ ...p, [cat]: isOpen }))}
              className="flex w-full items-center justify-between bg-slate-50 px-4 py-3 text-left"
            >
              <h3 className="font-bold text-[#201e5a]">{isOpen ? '▾' : '▸'} {cat}</h3>
              <span className="text-sm font-semibold text-[#201e5a]">{moedaBRL(totalCat)}</span>
            </button>
            {isOpen && (
              <div className="overflow-x-auto">
                <table className="w-full text-xs" style={{ minWidth: 1200 }}>
                  <thead className="bg-slate-100 text-[10px] uppercase text-slate-500">
                    <tr>
                      <th className="px-2 py-2 w-16">Conta</th>
                      <th className="px-2 py-2 text-left" style={{ minWidth: 280 }}>Descrição</th>
                      <th className="px-2 py-2 w-24">Tipo</th>
                      <th className="px-2 py-2 w-28">Previsto</th>
                      <th className="px-2 py-2 w-28">Realizado</th>
                      <th className="px-2 py-2 w-16">Diff</th>
                      <th className="px-2 py-2 w-28">Cen.1</th>
                      <th className="px-2 py-2 w-28">Cen.2</th>
                      <th className="px-2 py-2 w-28">Cen.3</th>
                      <th className="px-2 py-2 w-24">Índice</th>
                      <th className="px-2 py-2 text-left" style={{ minWidth: 180 }}>Obs</th>
                      <th className="w-10"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {lista.map((b) => {
                      const isPessoal = b.conta === '605';
                      const valPrev = isPessoal ? totalPessoal : b.previsto2024;
                      const valReal = isPessoal ? totalPessoal : b.realizadoAtual;
                      const diff = valPrev > 0 ? ((valReal - valPrev) / valPrev) * 100 : 0;
                      return (
                        <tr key={b.id} className="border-t border-slate-100">
                          <td className="px-2 py-1 text-center font-mono">{b.conta}</td>
                          <td className="px-2 py-1" style={{ minWidth: 280 }}>
                            {isPessoal ? (
                              <span className="font-semibold text-[#7c3aed]">{b.descricao}</span>
                            ) : (
                              <TextInput value={b.descricao} onChange={(v) => updateItem(b.id, { descricao: v })} />
                            )}
                          </td>
                          <td className="px-2 py-1">
                            <select
                              disabled={isPessoal}
                              value={b.tipo}
                              onChange={(e) => updateItem(b.id, { tipo: e.target.value as TipoDespesa })}
                              className="w-full rounded border border-slate-300 bg-white px-1 py-1 text-[11px] font-semibold disabled:bg-slate-100"
                              style={{ color: TIPO_COR[b.tipo] }}
                            >
                              {TIPOS.map((t) => <option key={t} value={t}>{t}</option>)}
                            </select>
                          </td>
                          <td className="px-1 py-1">
                            {isPessoal ? <span className="text-[#7c3aed]">{moedaBRL(totalPessoal)}</span> :
                              <NumberInput value={b.previsto2024} onChange={(v) => updateItem(b.id, { previsto2024: v })} />}
                          </td>
                          <td className="px-1 py-1">
                            {isPessoal ? <span className="text-[#7c3aed]">{moedaBRL(totalPessoal)}</span> :
                              <NumberInput value={b.realizadoAtual} onChange={(v) => updateItem(b.id, { realizadoAtual: v })} />}
                          </td>
                          <td className="px-2 py-1 text-center">
                            {valPrev > 0 && (
                              <span className={'rounded px-1.5 py-0.5 text-[10px] font-semibold ' + (diff > 5 ? 'bg-red-100 text-red-700' : diff < -5 ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700')}>
                                {diff >= 0 ? '+' : ''}{diff.toFixed(1)}%
                              </span>
                            )}
                          </td>
                          <td className="px-1 py-1">
                            {isPessoal ? <span className="text-[#7c3aed]">{moedaBRL(totalPessoal)}</span> :
                              <NumberInput value={b.cenario1} onChange={(v) => updateItem(b.id, { cenario1: v })} />}
                          </td>
                          <td className="px-1 py-1">
                            {isPessoal ? <span className="text-[#7c3aed]">{moedaBRL(totalPessoal)}</span> :
                              <NumberInput value={b.cenario2} onChange={(v) => updateItem(b.id, { cenario2: v })} />}
                          </td>
                          <td className="px-1 py-1">
                            {isPessoal ? <span className="text-[#7c3aed]">{moedaBRL(totalPessoal)}</span> :
                              <NumberInput value={b.cenario3} onChange={(v) => updateItem(b.id, { cenario3: v })} />}
                          </td>
                          <td className="px-1 py-1">
                            <select disabled={isPessoal} value={b.indiceReajuste} onChange={(e) => updateItem(b.id, { indiceReajuste: e.target.value as IndiceReajuste })} className="w-full rounded border border-slate-300 bg-white px-1 py-1 text-xs disabled:bg-slate-100">
                              {INDICES.map((i) => <option key={i} value={i}>{i}</option>)}
                            </select>
                          </td>
                          <td className="px-1 py-1" style={{ minWidth: 180 }}>
                            {!isPessoal && <TextInput value={b.observacoes} onChange={(v) => updateItem(b.id, { observacoes: v })} />}
                          </td>
                          <td className="px-1 py-1">
                            {!isPessoal && (
                              <button onClick={() => removeItem(b.id)} className="rounded bg-red-100 px-1.5 py-0.5 text-xs text-red-700 hover:bg-red-200">✕</button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        );
      })}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#201e5a] px-5 py-4 text-white mt-5">
        <div>
          <div className="text-xs uppercase text-[#97d8e8]">Total Geral · {CENARIOS.find(c => c.id === cenarioAtivo)?.label}</div>
          <div className="text-2xl font-bold">{moedaBRL(kpis.totalMensal)}</div>
        </div>
        <div className="text-right">
          <div className="text-xs uppercase text-[#97d8e8]">Total + Fundos (13%)</div>
          <div className="text-2xl font-bold">{moedaBRL(kpis.totalComEncargos)}</div>
          <div className="text-xs text-[#97d8e8]">Pessoal: {percent(kpis.percentualPessoal)}</div>
        </div>
      </div>

      <div>
        <button onClick={addItem} className="rounded bg-[#0077b6] px-3 py-1.5 text-sm font-semibold text-white hover:bg-[#005d8f]">
          + Adicionar Linha
        </button>
      </div>
    </>
  );
}

// ===== Cenários Consolidados — visão comparativa para o cliente =====
function ConsolidadoView({ items, totalPessoal, empNome }: { items: BudgetItem[]; totalPessoal: number; empNome: string }) {
  const valOf = (b: BudgetItem, key: 'previsto2024' | 'realizadoAtual' | 'cenario1' | 'cenario2' | 'cenario3') =>
    b.conta === '605' ? totalPessoal : (b[key] || 0);

  let tPrev = 0, tReal = 0, t1 = 0, t2 = 0, t3 = 0;
  for (const b of items) {
    tPrev += valOf(b, 'previsto2024');
    tReal += valOf(b, 'realizadoAtual');
    t1 += valOf(b, 'cenario1');
    t2 += valOf(b, 'cenario2');
    t3 += valOf(b, 'cenario3');
  }

  const hoje = new Date().toLocaleDateString('pt-BR');

  return (
    <div id="consolidado-export" className="consolidated-overlay bg-white p-4">
      <div className="rounded-xl bg-board-gradient px-6 py-5 text-white shadow-executive">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#e4a82c]">RPS Global · Budget System</div>
            <h2 className="mt-1 text-xl font-bold">Cenários Consolidados — Versão Cliente</h2>
            <div className="text-sm text-[#97d8e8]">{empNome || 'Empreendimento'} · Emitido em {hoje}</div>
          </div>
          <div className="hidden md:flex flex-col items-end text-[11px] text-[#97d8e8]">
            <span>Comparativo: Previsto · Realizado · 3 Cenários</span>
          </div>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-5 mt-5">
        <ConsKpi label="Previsto" value={tPrev} tone="#64748b" />
        <ConsKpi label="Realizado" value={tReal} tone="#0f766e" />
        <ConsKpi label="Cenário 1" value={t1} tone="#0077b6" />
        <ConsKpi label="Cenário 2" value={t2} tone="#0d1550" />
        <ConsKpi label="Cenário 3" value={t3} tone="#7c3aed" />
      </div>

      <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-xs" style={{ minWidth: 980 }}>
          <thead>
            <tr className="bg-[#0d1550] text-[11px] uppercase tracking-wide text-white">
              <th className="px-3 py-3 text-left w-20">Conta</th>
              <th className="px-3 py-3 text-left" style={{ minWidth: 320 }}>Descrição</th>
              <th className="px-3 py-3 text-left w-24">Tipo</th>
              <th className="px-3 py-3 text-right w-28">Previsto</th>
              <th className="px-3 py-3 text-right w-28">Realizado</th>
              <th className="px-3 py-3 text-right w-28">Cenário 1</th>
              <th className="px-3 py-3 text-right w-28">Cenário 2</th>
              <th className="px-3 py-3 text-right w-28">Cenário 3</th>
            </tr>
          </thead>
          <tbody>
            {CATEGORIAS_BUDGET.map((cat) => {
              const lista = items.filter((i) => i.categoria === cat);
              if (!lista.length) return null;
              let sPrev = 0, sReal = 0, s1 = 0, s2 = 0, s3 = 0;
              for (const b of lista) {
                sPrev += valOf(b, 'previsto2024');
                sReal += valOf(b, 'realizadoAtual');
                s1 += valOf(b, 'cenario1');
                s2 += valOf(b, 'cenario2');
                s3 += valOf(b, 'cenario3');
              }
              return (
                <Fragment key={cat}>
                  <tr key={`h-${cat}`} className="border-t border-slate-200 bg-slate-100">
                    <td colSpan={8} className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-[#0d1550]">
                      {cat}
                    </td>
                  </tr>
                  {lista.map((b, idx) => (
                    <tr key={b.id} className={`border-t border-slate-100 ${idx % 2 ? 'bg-slate-50/40' : ''}`}>
                      <td className="px-3 py-1.5 font-mono text-[11px]">{b.conta}</td>
                      <td className="px-3 py-1.5">{b.descricao}</td>
                      <td className="px-3 py-1.5">
                        <span className="inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase text-white" style={{ background: TIPO_COR[b.tipo] }}>
                          {b.tipo}
                        </span>
                      </td>
                      <td className="px-3 py-1.5 text-right tabular-nums">{moedaBRL(valOf(b, 'previsto2024'))}</td>
                      <td className="px-3 py-1.5 text-right tabular-nums">{moedaBRL(valOf(b, 'realizadoAtual'))}</td>
                      <td className="px-3 py-1.5 text-right tabular-nums">{moedaBRL(valOf(b, 'cenario1'))}</td>
                      <td className="px-3 py-1.5 text-right tabular-nums">{moedaBRL(valOf(b, 'cenario2'))}</td>
                      <td className="px-3 py-1.5 text-right tabular-nums">{moedaBRL(valOf(b, 'cenario3'))}</td>
                    </tr>
                  ))}
                  <tr key={`s-${cat}`} className="border-t border-slate-200 bg-[#eaf6fb] font-semibold text-[#0d1550]">
                    <td className="px-3 py-2"></td>
                    <td className="px-3 py-2">Subtotal {cat}</td>
                    <td></td>
                    <td className="px-3 py-2 text-right tabular-nums">{moedaBRL(sPrev)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{moedaBRL(sReal)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{moedaBRL(s1)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{moedaBRL(s2)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{moedaBRL(s3)}</td>
                  </tr>
                </Fragment>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="bg-[#201e5a] text-white">
              <td className="px-3 py-3"></td>
              <td className="px-3 py-3 text-sm font-bold uppercase">Total Geral</td>
              <td></td>
              <td className="px-3 py-3 text-right text-sm font-bold tabular-nums">{moedaBRL(tPrev)}</td>
              <td className="px-3 py-3 text-right text-sm font-bold tabular-nums">{moedaBRL(tReal)}</td>
              <td className="px-3 py-3 text-right text-sm font-bold tabular-nums">{moedaBRL(t1)}</td>
              <td className="px-3 py-3 text-right text-sm font-bold tabular-nums">{moedaBRL(t2)}</td>
              <td className="px-3 py-3 text-right text-sm font-bold tabular-nums">{moedaBRL(t3)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <p className="mt-4 text-[11px] text-slate-500">
        Documento gerado automaticamente pelo RPS Budget System. Valores mensais expressos em BRL. Cenários 1, 2 e 3
        representam diferentes níveis de ocupação/operação propostos para análise do cliente.
      </p>
    </div>
  );
}

function ConsKpi({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3" style={{ borderTop: `3px solid ${tone}` }}>
      <div className="text-[10px] uppercase tracking-wider text-slate-500">{label}</div>
      <div className="mt-1 text-base font-bold text-[#0d1550] tabular-nums">{moedaBRL(value)}</div>
    </div>
  );
}

function KCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="text-xs uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 text-lg font-bold text-[#201e5a]">{value}</div>
    </div>
  );
}
