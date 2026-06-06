import { useState } from 'react';
import { useStore } from '@/store/useStore';
import { CATEGORIAS_LAUDO } from '@/lib/constantes';
import { calcularCustoAnualLaudos, custoAnualLaudo } from '@/lib/calculos';
import { moedaBRL } from '@/lib/formato';
import { NumberInput, TextInput } from '@/components/common/Inputs';
import type { PeriodicidadeLaudo } from '@/types/budget';

const PERIODOS: PeriodicidadeLaudo[] = ['Mensal', 'Trimestral', 'Semestral', 'Anual', 'Bienal'];

export function Laudos() {
  const laudos = useStore((s) => s.laudos);
  const updateLaudo = useStore((s) => s.updateLaudo);
  const addLaudo = useStore((s) => s.addLaudo);
  const removeLaudo = useStore((s) => s.removeLaudo);
  const [filtro, setFiltro] = useState<string>('todos');

  const ativos = laudos.filter((l) => l.ativo);
  const custoAnual = calcularCustoAnualLaudos(laudos);
  const rateioMensal = custoAnual / 12;

  const filtered = filtro === 'todos' ? laudos : laudos.filter((l) => l.categoria === filtro);

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold text-[#201e5a]">Laudos Técnicos & Compliance</h1>
        <p className="text-sm text-slate-500">Programa anual de laudos obrigatórios e cronograma de vencimentos</p>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <KCard label="Laudos Ativos" value={`${ativos.length} / ${laudos.length}`} />
        <KCard label="Custo Anual Total" value={moedaBRL(custoAnual)} />
        <KCard label="Rateio Mensal" value={moedaBRL(rateioMensal)} />
      </div>

      <div className="flex flex-wrap gap-2">
        <Pill active={filtro === 'todos'} onClick={() => setFiltro('todos')}>Todos</Pill>
        {CATEGORIAS_LAUDO.map((c) => (
          <Pill key={c} active={filtro === c} onClick={() => setFiltro(c)}>{c}</Pill>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-2 py-2">Ativo</th>
              <th className="px-2 py-2 text-left">Nome</th>
              <th className="px-2 py-2 text-left">Categoria</th>
              <th className="px-2 py-2">Periodicidade</th>
              <th className="px-2 py-2 text-left">Base Legal</th>
              <th className="px-2 py-2">Custo Estimado</th>
              <th className="px-2 py-2">Custo Anual</th>
              <th className="px-2 py-2">Mês Venc.</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((l) => (
              <tr key={l.id} className="border-t border-slate-100">
                <td className="px-2 py-1 text-center">
                  <input type="checkbox" checked={l.ativo} onChange={(e) => updateLaudo(l.id, { ativo: e.target.checked })} className="h-4 w-4 accent-[#0077b6]" />
                </td>
                <td className="px-2 py-1"><TextInput value={l.nome} onChange={(v) => updateLaudo(l.id, { nome: v })} /></td>
                <td className="px-2 py-1"><TextInput value={l.categoria} onChange={(v) => updateLaudo(l.id, { categoria: v })} /></td>
                <td className="px-2 py-1">
                  <select value={l.periodicidade} onChange={(e) => updateLaudo(l.id, { periodicidade: e.target.value as PeriodicidadeLaudo })} className="rounded border border-slate-300 bg-white px-2 py-1 text-sm">
                    {PERIODOS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </td>
                <td className="px-2 py-1"><TextInput value={l.baseLegal} onChange={(v) => updateLaudo(l.id, { baseLegal: v })} /></td>
                <td className="px-2 py-1 w-28"><NumberInput value={l.custoEstimado} onChange={(v) => updateLaudo(l.id, { custoEstimado: v })} /></td>
                <td className="px-2 py-1 text-right font-semibold text-[#201e5a]">{moedaBRL(custoAnualLaudo(l))}</td>
                <td className="px-2 py-1 w-20"><NumberInput value={l.mesVencimento} min={1} onChange={(v) => updateLaudo(l.id, { mesVencimento: Math.max(1, Math.min(12, Math.round(v))) })} /></td>
                <td className="px-2 py-1">
                  <button onClick={() => removeLaudo(l.id)} className="rounded bg-red-100 px-2 py-0.5 text-xs text-red-700 hover:bg-red-200">✕</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button onClick={addLaudo} className="rounded bg-[#0077b6] px-3 py-1.5 text-sm font-semibold text-white hover:bg-[#005d8f]">
        + Novo Laudo
      </button>
    </div>
  );
}

function KCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="text-xs uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 text-xl font-bold text-[#201e5a]">{value}</div>
    </div>
  );
}

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className="rounded-full px-3 py-1 text-xs font-semibold transition-all"
      style={{
        background: active ? '#201e5a' : 'white',
        color: active ? 'white' : '#201e5a',
        border: '1px solid #cbd5e1',
      }}
    >
      {children}
    </button>
  );
}
