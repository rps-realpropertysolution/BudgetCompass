import { useMemo, useState } from 'react';
import { useStore } from '@/store/useStore';
import { CATEGORIAS_EQUIPE, CATEGORIA_COR } from '@/lib/constantes';
import { calcularCustoMensalCargo, calcularTotalPessoal, calcularTotalBudgetCenario } from '@/lib/calculos';
import { moedaBRL, percent } from '@/lib/formato';
import { NumberInput, TextInput } from '@/components/common/Inputs';
import { sugerirEquipe } from '@/lib/sugestaoEquipe';
import type { Cargo, EscalaTrabalho } from '@/types/budget';

const ESCALAS: EscalaTrabalho[] = ['5x2', '12x36', '6x1'];

export function Equipes() {
  const cargos = useStore((s) => s.cargos);
  const addCargo = useStore((s) => s.addCargo);
  const updateCargo = useStore((s) => s.updateCargo);
  const removeCargo = useStore((s) => s.removeCargo);
  const aplicarSugestao = useStore((s) => s.aplicarSugestao);
  const emp = useStore((s) => s.empreendimento);
  const budgetItems = useStore((s) => s.budgetItems);
  const cenarioAtivo = useStore((s) => s.cenarioAtivo);
  const igpm = useStore((s) => s.igpm);
  const ipca = useStore((s) => s.ipca);
  const dissidio = useStore((s) => s.dissidio);
  const setIndice = useStore((s) => s.setIndice);

  const [showSugestao, setShowSugestao] = useState(false);
  const sugestao = useMemo(() => sugerirEquipe(emp), [emp]);

  const totalPessoal = calcularTotalPessoal(cargos);
  const totalBudget = calcularTotalBudgetCenario(budgetItems, cenarioAtivo, totalPessoal);
  const headcount = cargos.reduce((a, c) => a + c.quantidade * (c.escala === '12x36' ? 2 : 1), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-[#201e5a]">Equipes</h1>
          <p className="text-sm text-slate-500">Estrutura de pessoal CLT com cálculo de custos</p>
        </div>
        <button onClick={() => setShowSugestao(true)} className="rounded-lg bg-gradient-to-r from-[#02b4d7] to-[#0077b6] px-4 py-2 text-sm font-semibold text-white shadow hover:opacity-90">
          ✨ Sugestão Automática
        </button>
      </div>

      {/* Resumo */}
      <div className="grid gap-4 md:grid-cols-4">
        <Resumo label="Total Pessoal" value={moedaBRL(totalPessoal)} />
        <Resumo label="Headcount" value={String(headcount)} />
        <Resumo label="% do Budget" value={percent(totalBudget > 0 ? (totalPessoal / totalBudget) * 100 : 0)} />
        <Resumo label="Nº de Cargos" value={String(cargos.length)} />
      </div>

      {/* Índices */}
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Índices de Reajuste (%)</h3>
        <div className="grid gap-3 md:grid-cols-3">
          <Field label="IGP-M"><NumberInput value={igpm} step={0.1} onChange={(v) => setIndice('igpm', v)} /></Field>
          <Field label="IPCA"><NumberInput value={ipca} step={0.1} onChange={(v) => setIndice('ipca', v)} /></Field>
          <Field label="Dissídio"><NumberInput value={dissidio} step={0.1} onChange={(v) => setIndice('dissidio', v)} /></Field>
        </div>
      </section>

      {CATEGORIAS_EQUIPE.map((cat) => {
        const items = cargos.filter((c) => c.categoria === cat);
        const cor = CATEGORIA_COR[cat];
        const totalCat = items.reduce((a, c) => a + calcularCustoMensalCargo(c), 0);
        return (
          <section key={cat} className="overflow-hidden rounded-xl border" style={{ borderColor: cor.border }}>
            <div className="flex items-center justify-between px-4 py-3" style={{ background: cor.bg, color: cor.text }}>
              <h3 className="font-bold">{cat}</h3>
              <div className="flex items-center gap-3">
                <span className="text-sm">{items.length} cargo(s) · <strong>{moedaBRL(totalCat)}/mês</strong></span>
                <button onClick={() => addCargo(cat)} className="rounded px-2 py-1 text-xs font-semibold text-white" style={{ background: cor.badge }}>+ Cargo</button>
              </div>
            </div>
            {items.length > 0 && (
              <div className="overflow-x-auto bg-white">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-3 py-2 text-left">Função</th>
                      <th className="px-3 py-2">Escala</th>
                      <th className="px-3 py-2">Sal. Base</th>
                      <th className="px-3 py-2">Enc. %</th>
                      <th className="px-3 py-2">Benef./p</th>
                      <th className="px-3 py-2">Outros</th>
                      <th className="px-3 py-2">Qtd</th>
                      <th className="px-3 py-2 text-right">Custo Total</th>
                      <th className="px-3 py-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((c) => (
                      <tr key={c.id} className="border-t border-slate-100">
                        <td className="px-2 py-1"><TextInput value={c.funcao} onChange={(v) => updateCargo(c.id, { funcao: v })} /></td>
                        <td className="px-2 py-1">
                          <select value={c.escala} onChange={(e) => updateCargo(c.id, { escala: e.target.value as EscalaTrabalho })} className="w-full rounded border border-slate-300 bg-white px-1 py-1 text-sm">
                            {ESCALAS.map((e) => <option key={e} value={e}>{e}</option>)}
                          </select>
                        </td>
                        <td className="px-2 py-1"><NumberInput value={c.salarioBase} onChange={(v) => updateCargo(c.id, { salarioBase: v })} /></td>
                        <td className="px-2 py-1"><NumberInput value={c.encargos * 100} step={1} onChange={(v) => updateCargo(c.id, { encargos: v / 100 })} /></td>
                        <td className="px-2 py-1"><NumberInput value={c.beneficios} onChange={(v) => updateCargo(c.id, { beneficios: v })} /></td>
                        <td className="px-2 py-1"><NumberInput value={c.outrosCustos} onChange={(v) => updateCargo(c.id, { outrosCustos: v })} /></td>
                        <td className="px-2 py-1 w-20"><NumberInput value={c.quantidade} onChange={(v) => updateCargo(c.id, { quantidade: v })} /></td>
                        <td className="px-3 py-1 text-right font-semibold text-[#201e5a]">{moedaBRL(calcularCustoMensalCargo(c))}</td>
                        <td className="px-2 py-1">
                          <button onClick={() => removeCargo(c.id)} className="rounded bg-red-100 px-2 py-0.5 text-xs text-red-700 hover:bg-red-200">✕</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        );
      })}

      {showSugestao && (
        <Modal onClose={() => setShowSugestao(false)} title="✨ Sugestão Automática de Equipe">
          <p className="mb-3 text-sm text-slate-600">
            Baseado em: {emp.quantidadeUnidades} unidades · {emp.areaTotal}m² · {emp.quantidadeAcessos} acesso(s) · operação {emp.operacao24h ? '24h' : 'comercial'}.
            <br /><strong>Atenção:</strong> aplicar irá substituir todos os cargos atuais.
          </p>
          <div className="max-h-96 overflow-y-auto rounded border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-100 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-2 py-1 text-left">Função</th>
                  <th className="px-2 py-1">Escala</th>
                  <th className="px-2 py-1">Sal. Base</th>
                  <th className="px-2 py-1">Qtd</th>
                  <th className="px-2 py-1 text-right">Custo</th>
                </tr>
              </thead>
              <tbody>
                {sugestao.map((s, i) => (
                  <tr key={i} className="border-t border-slate-100">
                    <td className="px-2 py-1">{s.funcao}</td>
                    <td className="px-2 py-1 text-center">{s.escala}</td>
                    <td className="px-2 py-1 text-right">{moedaBRL(s.salarioBase)}</td>
                    <td className="px-2 py-1 text-center">{s.quantidade}</td>
                    <td className="px-2 py-1 text-right">{moedaBRL(calcularCustoMensalCargo({ ...s, id: '' } as Cargo))}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-50 font-bold">
                <tr>
                  <td colSpan={4} className="px-2 py-1 text-right">Total</td>
                  <td className="px-2 py-1 text-right text-[#201e5a]">
                    {moedaBRL(sugestao.reduce((a, s) => a + calcularCustoMensalCargo({ ...s, id: '' } as Cargo), 0))}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button onClick={() => setShowSugestao(false)} className="rounded bg-slate-200 px-3 py-1.5 text-sm">Cancelar</button>
            <button
              onClick={() => { aplicarSugestao(sugestao); setShowSugestao(false); }}
              className="rounded bg-[#0077b6] px-3 py-1.5 text-sm font-semibold text-white hover:bg-[#005d8f]"
            >
              Aplicar Sugestão
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Resumo({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="text-xs uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 text-xl font-bold text-[#201e5a]">{value}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</label>
      {children}
    </div>
  );
}

function Modal({ children, onClose, title }: { children: React.ReactNode; onClose: () => void; title: string }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="w-full max-w-2xl rounded-xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-bold text-[#201e5a]">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}
