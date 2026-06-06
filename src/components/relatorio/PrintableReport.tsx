import { useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { BENCHMARK_CUSTO_M2, CATEGORIAS_BUDGET, CATEGORIAS_EQUIPE, CATEGORIA_COR } from '@/lib/constantes';
import { benchmarkStatus, calcularCustoAnualLaudos, calcularCustoMensalCargo, calcularKPIs, calcularRateioUnidade, calcularTotalPessoal, custoAnualLaudo } from '@/lib/calculos';
import { moedaBRL, percent } from '@/lib/formato';
import { RpsLogo } from './RpsLogo';

interface Props {
  tipo: 'sintetico' | 'analitico';
  onClose: () => void;
}

export function PrintableReport({ tipo, onClose }: Props) {
  const s = useStore();
  const totalPessoal = calcularTotalPessoal(s.cargos);
  const kpis = calcularKPIs(s.budgetItems, s.cargos, s.empreendimento, s.cenarioAtivo);
  const bench = BENCHMARK_CUSTO_M2[s.empreendimento.tipo];
  const status = benchmarkStatus(kpis.custoM2, s.empreendimento.tipo);
  const headcount = s.cargos.reduce((a, c) => a + c.quantidade * (c.escala === '12x36' ? 2 : 1), 0);
  const totalFracoes = s.unidadesRateio.reduce((a, u) => a + u.fracaoIdeal, 0);
  const custoLaudosAno = calcularCustoAnualLaudos(s.laudos);
  const isAnalitico = tipo === 'analitico';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const imprimir = () => {
    document.body.classList.add('printing-report');
    setTimeout(() => {
      window.print();
      setTimeout(() => document.body.classList.remove('printing-report'), 500);
    }, 50);
  };

  const range = bench.max - bench.min;
  const markerPct = range > 0 ? Math.max(0, Math.min(100, ((kpis.custoM2 - bench.min) / range) * 100)) : 50;

  const cenarios: ('cenario1' | 'cenario2' | 'cenario3')[] = ['cenario1', 'cenario2', 'cenario3'];
  const totalCenario = (cen: typeof cenarios[number]) =>
    s.budgetItems.filter((b) => b.conta !== '605').reduce((a, b) => a + (b[cen] || 0), 0) + totalPessoal;

  return (
    <div className="report-overlay fixed inset-0 z-[60] overflow-y-auto bg-slate-300/95 p-4">
      <div className="report-toolbar sticky top-0 z-10 mb-4 flex items-center justify-between rounded-lg bg-[#201e5a] px-4 py-3 text-white shadow-lg">
        <div className="text-sm">
          <strong>Relatório {isAnalitico ? 'Analítico' : 'Sintético'}</strong>
          <span className="ml-3 text-xs text-[#97d8e8]">Use Ctrl+P ou o botão para imprimir/salvar em PDF (escala 85% recomendada)</span>
        </div>
        <div className="flex gap-2">
          <button onClick={imprimir} className="rounded bg-white px-4 py-1.5 text-sm font-semibold text-[#201e5a] hover:bg-slate-100">🖨️ Imprimir / Salvar PDF</button>
          <button onClick={onClose} className="rounded bg-red-500 px-3 py-1.5 text-sm font-semibold hover:bg-red-600">✕ Fechar</button>
        </div>
      </div>

      {/* PÁGINA 1 — CAPA */}
      <div className="report-page relative" style={{ background: 'linear-gradient(135deg,#0d1550 0%,#201e5a 50%,#0a4578 100%)', color: 'white' }}>
        <div className="absolute inset-x-0 top-0 h-[5px]" style={{ background: '#02b4d7' }} />
        {/* watermark S */}
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.04] pointer-events-none">
          <span style={{ fontSize: 480, fontWeight: 800, color: 'white' }}>S</span>
        </div>
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none">
          <div style={{ position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(45deg,white 0,white 1px,transparent 1px,transparent 30px)' }} />
        </div>

        <div className="relative flex h-[297mm] flex-col justify-between p-16">
          <div>
            <RpsLogo width={260} height={70} />
          </div>
          <div className="space-y-6">
            <div className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#97d8e8]">Estudo de Budget Condominial</div>
            <h1 className="text-5xl font-extrabold leading-tight">{s.empreendimento.nome || 'Empreendimento'}</h1>
            <p className="text-base text-[#ccebf3]">{s.empreendimento.endereco || '—'}</p>
            <div className="flex flex-wrap gap-2 pt-2">
              <Pill>Tipo: {s.empreendimento.tipo}</Pill>
              <Pill>Estudo: {s.empreendimento.tipoEstudo === 'novo' ? 'Do Zero' : 'Transição'}</Pill>
              <Pill>Data: {new Date(s.empreendimento.dataEstudo).toLocaleDateString('pt-BR')}</Pill>
              <Pill>Cenário: {s.cenarioAtivo.replace('cenario', 'Cenário ')}</Pill>
              <Pill>Área Total: {s.empreendimento.areaTotal} m²</Pill>
            </div>
          </div>
          <div className="border-t border-white/15 pt-4 text-xs text-[#97d8e8]">
            Preparado por <strong className="text-white">Real Property Solutions</strong>
            {s.empreendimento.responsavelTecnico ? ` · ${s.empreendimento.responsavelTecnico}` : ''}
            <div className="mt-1 text-[10px]">© {new Date().getFullYear()} RPS Budget System</div>
          </div>
        </div>
      </div>

      {/* PÁGINA 2 — SUMÁRIO EXECUTIVO */}
      <div className="report-page p-10">
        <PageHeader title="Sumário Executivo" page={2} />

        <h3 className="mb-2 text-sm font-bold uppercase text-[#201e5a]">Dados do Empreendimento</h3>
        <div className="mb-5 grid grid-cols-2 gap-x-6 gap-y-1 text-xs">
          <Info l="Empreendimento" v={s.empreendimento.nome || '—'} />
          <Info l="Endereço" v={s.empreendimento.endereco || '—'} />
          <Info l="Tipo" v={s.empreendimento.tipo} />
          <Info l="Tipo de Estudo" v={s.empreendimento.tipoEstudo} />
          <Info l="Proprietário" v={s.empreendimento.proprietario || '—'} />
          <Info l="Síndico" v={s.empreendimento.sindico || '—'} />
          <Info l="Responsável Técnico" v={s.empreendimento.responsavelTecnico || '—'} />
          <Info l="Data do Estudo" v={s.empreendimento.dataEstudo} />
          <Info l="Unidades" v={String(s.empreendimento.quantidadeUnidades)} />
          <Info l="Área Total" v={`${s.empreendimento.areaTotal} m²`} />
          <Info l="Torres / Elevadores" v={`${s.empreendimento.quantidadeTorres} / ${s.empreendimento.quantidadeElevadores}`} />
          <Info l="Operação" v={s.empreendimento.operacao24h ? '24 horas' : 'Comercial'} />
        </div>

        <h3 className="mb-2 text-sm font-bold uppercase text-[#201e5a]">Indicadores Financeiros</h3>
        <div className="mb-5 grid grid-cols-4 gap-2 text-xs">
          <Kpi label="Total Mensal" v={moedaBRL(kpis.totalMensal)} accent="#0077b6" />
          <Kpi label="Custo / m²" v={moedaBRL(kpis.custoM2)} accent="#02b4d7" />
          <Kpi label="Custo / Unidade" v={moedaBRL(kpis.custoUnidade)} accent="#15803d" />
          <Kpi label="% Pessoal" v={percent(kpis.percentualPessoal)} accent="#7c3aed" />
          <Kpi label="Total + Fundos" v={moedaBRL(kpis.totalComEncargos)} accent="#201e5a" />
          <Kpi label="Reserva (5%)" v={moedaBRL(kpis.fundoReserva)} accent="#0077b6" />
          <Kpi label="Contingência (5%)" v={moedaBRL(kpis.fundoContingencia)} accent="#d97706" />
          <Kpi label="Inadimplência (3%)" v={moedaBRL(kpis.inadimplencia)} accent="#dc2626" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <h3 className="mb-2 text-sm font-bold uppercase text-[#201e5a]">Estrutura de Equipes</h3>
            <div className="space-y-1 text-xs">
              {CATEGORIAS_EQUIPE.map((c) => {
                const lista = s.cargos.filter((x) => x.categoria === c);
                if (lista.length === 0) return null;
                const t = lista.reduce((a, x) => a + calcularCustoMensalCargo(x), 0);
                return (
                  <div key={c} className="flex justify-between rounded px-2 py-1" style={{ background: CATEGORIA_COR[c].bg }}>
                    <span style={{ color: CATEGORIA_COR[c].text }}>{c} ({lista.length})</span>
                    <strong style={{ color: CATEGORIA_COR[c].text }}>{moedaBRL(t)}</strong>
                  </div>
                );
              })}
              <div className="mt-2 flex justify-between border-t pt-1 font-bold text-[#201e5a]">
                <span>Total Pessoal · {headcount} HC</span><span>{moedaBRL(totalPessoal)}</span>
              </div>
            </div>
          </div>
          <div>
            <h3 className="mb-2 text-sm font-bold uppercase text-[#201e5a]">Resumo de Laudos</h3>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between"><span>Total cadastrados</span><strong>{s.laudos.length}</strong></div>
              <div className="flex justify-between"><span>Ativos</span><strong>{s.laudos.filter((l) => l.ativo).length}</strong></div>
              <div className="flex justify-between"><span>Custo anual</span><strong>{moedaBRL(custoLaudosAno)}</strong></div>
              <div className="flex justify-between border-t pt-1 font-bold text-[#201e5a]"><span>Rateio mensal</span><span>{moedaBRL(custoLaudosAno / 12)}</span></div>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <h3 className="mb-2 text-sm font-bold uppercase text-[#201e5a]">Benchmark de Custo/m² · {s.empreendimento.tipo}</h3>
          <div className="relative h-5 w-full rounded-full" style={{ background: 'linear-gradient(90deg,#22c55e,#facc15,#ef4444)' }}>
            <div className="absolute top-0 h-5 w-1 bg-[#201e5a]" style={{ left: `${markerPct}%` }} />
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-slate-500">
            <span>R$ {bench.min}/m²</span>
            <span className="font-bold text-[#201e5a]">{moedaBRL(kpis.custoM2)}/m² · {status === 'ok' ? 'dentro do benchmark' : status === 'alto' ? 'acima do benchmark' : 'abaixo do benchmark'}</span>
            <span>R$ {bench.max}/m²</span>
          </div>
        </div>
      </div>

      {/* PÁGINA 3 — EQUIPES */}
      <div className="report-page p-10">
        <PageHeader title="Equipes" page={3} />
        {CATEGORIAS_EQUIPE.map((cat) => {
          const lista = s.cargos.filter((c) => c.categoria === cat);
          if (lista.length === 0) return null;
          const cor = CATEGORIA_COR[cat];
          return (
            <div key={cat} className="mb-4">
              <div className="rounded-t px-3 py-1.5 text-xs font-bold" style={{ background: cor.badge, color: 'white' }}>{cat}</div>
              <table className="w-full border border-slate-200 text-[10px]">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-2 py-1 text-left">Função</th>
                    <th className="px-1 py-1">Escala</th>
                    <th className="px-1 py-1 text-right">Sal. Base</th>
                    <th className="px-1 py-1">Enc.%</th>
                    <th className="px-1 py-1 text-right">Benef./p</th>
                    <th className="px-1 py-1 text-right">Outros</th>
                    <th className="px-1 py-1">Qtd</th>
                    <th className="px-2 py-1 text-right">Custo Total</th>
                  </tr>
                </thead>
                <tbody>
                  {lista.map((c) => (
                    <tr key={c.id} className="border-t border-slate-100">
                      <td className="px-2 py-1">{c.funcao}</td>
                      <td className="px-1 py-1 text-center">{c.escala}</td>
                      <td className="px-1 py-1 text-right">{moedaBRL(c.salarioBase)}</td>
                      <td className="px-1 py-1 text-center">{(c.encargos * 100).toFixed(0)}%</td>
                      <td className="px-1 py-1 text-right">{moedaBRL(c.beneficios)}</td>
                      <td className="px-1 py-1 text-right">{moedaBRL(c.outrosCustos)}</td>
                      <td className="px-1 py-1 text-center">{c.quantidade}</td>
                      <td className="px-2 py-1 text-right font-semibold">{moedaBRL(calcularCustoMensalCargo(c))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}
        <div className="mt-2 flex justify-between rounded bg-[#201e5a] px-3 py-2 text-sm font-bold text-white">
          <span>Total Pessoal · {headcount} HC</span><span>{moedaBRL(totalPessoal)}/mês</span>
        </div>
        <p className="mt-3 text-[10px] text-slate-500">
          Nota: encargos CLT padrão ~70% (INSS, FGTS, férias, 13º, provisões). Escala 12×36 multiplica por 2 turnos por posto. 5×2 e 6×1 = 1 posto.
        </p>
      </div>

      {/* PÁGINA 4 — BUDGET */}
      <div className="report-page p-10">
        <PageHeader title="Budget Operacional" page={4} />
        <div className="mb-4 grid grid-cols-3 gap-2 text-xs">
          {cenarios.map((cen) => {
            const ativo = cen === s.cenarioAtivo;
            return (
              <div key={cen} className="rounded p-3" style={{ background: ativo ? '#201e5a' : '#eaf6fb', color: ativo ? 'white' : '#201e5a' }}>
                <div className="text-[10px] uppercase">{cen.replace('cenario', 'Cenário ')}{ativo ? ' · Ativo' : ''}</div>
                <div className="text-lg font-bold">{moedaBRL(totalCenario(cen))}</div>
              </div>
            );
          })}
        </div>

        {CATEGORIAS_BUDGET.map((cat) => {
          const lista = s.budgetItems.filter((i) => i.categoria === cat);
          if (lista.length === 0) return null;
          const totItens = lista.reduce((a, i) => a + (i.conta === '605' ? totalPessoal : (i[s.cenarioAtivo] || 0)), 0);
          return (
            <div key={cat} className="mb-3">
              <div className="rounded-t bg-slate-100 px-2 py-1 text-[10px] font-bold text-[#201e5a]">{cat} · {moedaBRL(totItens)}</div>
              <table className="w-full border border-slate-200 text-[9px]">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-1 py-1 text-left">Conta · Descrição</th>
                    <th className="px-1 py-1 text-right">Previsto</th>
                    <th className="px-1 py-1 text-right">Realizado</th>
                    <th className="px-1 py-1 text-right">Cen.1</th>
                    <th className="px-1 py-1 text-right">Cen.2</th>
                    <th className="px-1 py-1 text-right">Cen.3</th>
                    <th className="px-1 py-1 text-right">%Total</th>
                  </tr>
                </thead>
                <tbody>
                  {lista.map((i) => {
                    const isPes = i.conta === '605';
                    const valor = isPes ? totalPessoal : (i[s.cenarioAtivo] || 0);
                    const pct = kpis.totalMensal > 0 ? (valor / kpis.totalMensal) * 100 : 0;
                    return (
                      <tr key={i.id} className="border-t border-slate-100">
                        <td className="px-1 py-1"><span className="font-mono">{i.conta}</span> {i.descricao}</td>
                        <td className="px-1 py-1 text-right">{moedaBRL(isPes ? totalPessoal : i.previsto2024)}</td>
                        <td className="px-1 py-1 text-right">{moedaBRL(isPes ? totalPessoal : i.realizadoAtual)}</td>
                        <td className="px-1 py-1 text-right">{moedaBRL(isPes ? totalPessoal : i.cenario1)}</td>
                        <td className="px-1 py-1 text-right">{moedaBRL(isPes ? totalPessoal : i.cenario2)}</td>
                        <td className="px-1 py-1 text-right">{moedaBRL(isPes ? totalPessoal : i.cenario3)}</td>
                        <td className="px-1 py-1 text-right">{pct.toFixed(1)}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          );
        })}

        <div className="mt-3 flex justify-between rounded bg-[#201e5a] px-3 py-2 text-sm font-bold text-white">
          <span>Total Geral · {s.cenarioAtivo.replace('cenario', 'Cenário ')}</span><span>{moedaBRL(kpis.totalMensal)}</span>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
          <FBox label="Fundo Reserva (5%)" v={kpis.fundoReserva} />
          <FBox label="Contingência (5%)" v={kpis.fundoContingencia} />
          <FBox label="Inadimplência (3%)" v={kpis.inadimplencia} />
        </div>
      </div>

      {/* PÁGINA 5 — LAUDOS */}
      <div className="report-page p-10">
        <PageHeader title="Programa de Laudos & Compliance" page={5} />
        <div className="mb-4 grid grid-cols-3 gap-2 text-xs">
          <Kpi label="Laudos Ativos" v={`${s.laudos.filter((l) => l.ativo).length} / ${s.laudos.length}`} accent="#0077b6" />
          <Kpi label="Custo Anual" v={moedaBRL(custoLaudosAno)} accent="#15803d" />
          <Kpi label="Rateio Mensal" v={moedaBRL(custoLaudosAno / 12)} accent="#7c3aed" />
        </div>

        {Array.from(new Set(s.laudos.map((l) => l.categoria))).map((cat) => {
          const lista = s.laudos.filter((l) => l.categoria === cat);
          return (
            <div key={cat} className="mb-3">
              <div className="rounded-t bg-slate-100 px-2 py-1 text-[10px] font-bold text-[#201e5a]">{cat}</div>
              <table className="w-full border border-slate-200 text-[9px]">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-1 py-1 text-left">Nome</th>
                    <th className="px-1 py-1 text-left">Base Legal</th>
                    <th className="px-1 py-1">Periodicidade</th>
                    <th className="px-1 py-1 text-right">Custo Estim.</th>
                    <th className="px-1 py-1 text-right">Custo Anual</th>
                    <th className="px-1 py-1">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {lista.map((l) => (
                    <tr key={l.id} className="border-t border-slate-100">
                      <td className="px-1 py-1">{l.nome}</td>
                      <td className="px-1 py-1">{l.baseLegal}</td>
                      <td className="px-1 py-1 text-center">{l.periodicidade}</td>
                      <td className="px-1 py-1 text-right">{moedaBRL(l.custoEstimado)}</td>
                      <td className="px-1 py-1 text-right font-semibold">{l.ativo ? moedaBRL(custoAnualLaudo(l)) : '—'}</td>
                      <td className="px-1 py-1 text-center">{l.ativo ? '✓' : '○'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}

        <div className="mt-3 flex justify-between rounded bg-[#201e5a] px-3 py-2 text-sm font-bold text-white">
          <span>Custo Anual Total</span><span>{moedaBRL(custoLaudosAno)}</span>
        </div>
      </div>

      {/* PÁGINA 6 — RATEIO (condicional) */}
      {s.unidadesRateio.length > 0 && (
        <div className="report-page p-10">
          <PageHeader title="Rateio por Unidade" page={6} />
          <div className="mb-4 grid grid-cols-4 gap-2 text-xs">
            <Kpi label="Total p/ Rateio" v={moedaBRL(kpis.totalComEncargos)} accent="#0077b6" />
            <Kpi label="Unidades" v={String(s.unidadesRateio.length)} accent="#02b4d7" />
            <Kpi label="Rateio Médio" v={moedaBRL(kpis.totalComEncargos / s.unidadesRateio.length)} accent="#15803d" />
            <Kpi label="Total Frações" v={`${totalFracoes.toFixed(2)}%`} accent="#7c3aed" />
          </div>
          <table className="w-full border border-slate-200 text-[9px]">
            <thead className="bg-slate-100">
              <tr>
                <th className="px-1 py-1 text-left">Unidade</th>
                <th className="px-1 py-1">Torre</th>
                <th className="px-1 py-1">Andar</th>
                <th className="px-1 py-1">Tipo</th>
                <th className="px-1 py-1 text-right">Fração %</th>
                <th className="px-1 py-1 text-right">Rateio/mês</th>
              </tr>
            </thead>
            <tbody>
              {s.unidadesRateio.slice(0, 40).map((u) => (
                <tr key={u.id} className="border-t border-slate-100">
                  <td className="px-1 py-1">{u.identificacao}</td>
                  <td className="px-1 py-1 text-center">{u.torre}</td>
                  <td className="px-1 py-1 text-center">{u.andar}</td>
                  <td className="px-1 py-1 text-center">{u.tipo}</td>
                  <td className="px-1 py-1 text-right">{u.fracaoIdeal.toFixed(4)}</td>
                  <td className="px-1 py-1 text-right font-semibold">{moedaBRL(calcularRateioUnidade(kpis.totalComEncargos, u.fracaoIdeal, totalFracoes))}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {s.unidadesRateio.length > 40 && (
            <p className="mt-2 text-[10px] italic text-slate-500">
              Exibindo as primeiras 40 unidades de {s.unidadesRateio.length} — listagem completa disponível na exportação Excel.
            </p>
          )}
        </div>
      )}

      {/* PÁGINA 7 — CONSIDERAÇÕES FINAIS */}
      <div className="report-page relative" style={{ background: 'linear-gradient(135deg,#0d1550,#201e5a,#0a4578)', color: 'white' }}>
        <div className="absolute inset-x-0 top-0 h-[5px]" style={{ background: '#02b4d7' }} />
        <div className="relative flex h-[297mm] flex-col p-12">
          <h2 className="mb-6 text-3xl font-extrabold">Considerações Finais</h2>

          <div className="mb-6 space-y-3 text-sm leading-relaxed">
            {status === 'alto' && (
              <Rec>⚠ Custo/m² <strong>acima do benchmark</strong> RPS para empreendimentos {s.empreendimento.tipo} ({moedaBRL(bench.min)}–{moedaBRL(bench.max)}/m²). Recomendamos revisar contratos de manutenção, índices de reajuste e dimensionamento de equipes.</Rec>
            )}
            {status === 'baixo' && (
              <Rec>ℹ Custo/m² <strong>abaixo do benchmark</strong> RPS para {s.empreendimento.tipo}. Verifique se todos os serviços essenciais, laudos obrigatórios e provisões estão devidamente contemplados.</Rec>
            )}
            {status === 'ok' && (
              <Rec>✓ Custo/m² <strong>dentro do benchmark</strong> RPS para {s.empreendimento.tipo}. Estrutura financeira aderente às melhores práticas do mercado.</Rec>
            )}
            {kpis.percentualPessoal > 60 && (
              <Rec>⚠ Pessoal representa <strong>{percent(kpis.percentualPessoal)}</strong> do orçamento. Sugerimos analisar otimização de escalas, terceirização parcial ou automação de processos.</Rec>
            )}
            <Rec>📌 Cenário de referência: <strong>{s.cenarioAtivo.replace('cenario', 'Cenário ')}</strong> — Total mensal {moedaBRL(kpis.totalMensal)} + 13% de fundos = {moedaBRL(kpis.totalComEncargos)}.</Rec>
            <Rec>📅 Reavaliação trimestral recomendada para acompanhar variações de IGP-M ({s.igpm}%), IPCA ({s.ipca}%) e dissídio ({s.dissidio}%).</Rec>
            <Rec>📋 {s.laudos.filter((l) => l.ativo).length} laudos técnicos ativos no cronograma — custo anual {moedaBRL(custoLaudosAno)}. Garantir agendamento conforme periodicidade.</Rec>
          </div>

          <div className="mb-6 rounded-lg bg-white/10 p-5 text-sm">
            <h3 className="mb-2 text-base font-bold text-[#97d8e8]">Metodologia RPS</h3>
            <p className="text-xs leading-relaxed text-[#ccebf3]">
              Este estudo foi elaborado pela Real Property Solutions seguindo benchmarks setoriais, normas técnicas vigentes (ABNT, NRs) e melhores práticas de gestão condominial. Os valores apresentados consideram encargos CLT completos, índices oficiais de reajuste e provisões para fundos de reserva (5%), contingência (5%) e inadimplência (3%). Os três cenários permitem análise de sensibilidade frente a diferentes níveis de ocupação e ativação de serviços.
            </p>
          </div>

          <div className="mt-auto border-t border-white/15 pt-4">
            <div className="flex items-end justify-between">
              <RpsLogo width={180} height={48} />
              <div className="text-right text-xs text-[#97d8e8]">
                Gerado em {new Date().toLocaleString('pt-BR')}<br />
                RPS Budget System v2.0
              </div>
            </div>
          </div>
        </div>
      </div>

      {!isAnalitico && null /* Sintético usa as mesmas páginas — diferenciação opcional futura */}
    </div>
  );
}

function PageHeader({ title, page }: { title: string; page: number }) {
  return (
    <div className="mb-5 flex items-end justify-between border-b-2 border-[#02b4d7] pb-2">
      <h2 className="text-2xl font-extrabold" style={{ color: '#201e5a' }}>{title}</h2>
      <span className="text-xs font-semibold uppercase tracking-wider text-[#02b4d7]">Página {page}</span>
    </div>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full border border-white/30 bg-white/10 px-3 py-1 text-xs font-medium">{children}</span>;
}

function Info({ l, v }: { l: string; v: string }) {
  return (
    <div className="border-b border-dotted border-slate-200 py-0.5">
      <span className="text-slate-500">{l}:</span> <strong className="text-[#201e5a]">{v}</strong>
    </div>
  );
}

function Kpi({ label, v, accent }: { label: string; v: string; accent: string }) {
  return (
    <div className="rounded border bg-white p-2" style={{ borderTop: `3px solid ${accent}` }}>
      <div className="text-[8px] uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-0.5 text-sm font-bold" style={{ color: '#201e5a' }}>{v}</div>
    </div>
  );
}

function FBox({ label, v }: { label: string; v: number }) {
  return (
    <div className="rounded bg-slate-50 p-2 text-center">
      <div className="text-[9px] uppercase text-slate-500">{label}</div>
      <div className="text-sm font-bold text-[#201e5a]">{moedaBRL(v)}</div>
    </div>
  );
}

function Rec({ children }: { children: React.ReactNode }) {
  return <div className="rounded-lg border-l-4 border-[#02b4d7] bg-white/10 p-3">{children}</div>;
}
