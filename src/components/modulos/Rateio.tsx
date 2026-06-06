import { useMemo, useState } from 'react';
import { useStore } from '@/store/useStore';
import { calcularKPIs, calcularRateioUnidade, calcularTotalPessoal } from '@/lib/calculos';
import { moedaBRL } from '@/lib/formato';
import { NumberInput, TextInput } from '@/components/common/Inputs';
import type { CenarioOcupacao, UnidadeRateio } from '@/types/budget';
import { gerarId } from '@/lib/formato';

const CENARIOS: { id: CenarioOcupacao; label: string }[] = [
  { id: 'cenario1', label: 'Cenário 1' },
  { id: 'cenario2', label: 'Cenário 2' },
  { id: 'cenario3', label: 'Cenário 3' },
];

export function Rateio() {
  const unidades = useStore((s) => s.unidadesRateio);
  const addUnidade = useStore((s) => s.addUnidadeRateio);
  const updateUnidade = useStore((s) => s.updateUnidadeRateio);
  const removeUnidade = useStore((s) => s.removeUnidadeRateio);
  const aplicarUnidades = useStore((s) => s.aplicarUnidades);
  const emp = useStore((s) => s.empreendimento);
  const cargos = useStore((s) => s.cargos);
  const items = useStore((s) => s.budgetItems);
  const cenarioAtivo = useStore((s) => s.cenarioAtivo);
  const setCenarioAtivo = useStore((s) => s.setCenarioAtivo);

  const kpis = calcularKPIs(items, cargos, emp, cenarioAtivo);
  const totalComFundos = kpis.totalComEncargos;
  const totalFracoes = useMemo(() => unidades.reduce((a, u) => a + (u.fracaoIdeal || 0), 0), [unidades]);

  const [torres, setTorres] = useState(1);
  const [andares, setAndares] = useState(10);
  const [unidPorAndar, setUnidPorAndar] = useState(4);

  const gerar = () => {
    const total = torres * andares * unidPorAndar;
    if (total <= 0) return;
    const fracao = 100 / total;
    const list: UnidadeRateio[] = [];
    for (let t = 1; t <= torres; t++) {
      for (let a = 1; a <= andares; a++) {
        for (let u = 1; u <= unidPorAndar; u++) {
          list.push({
            id: gerarId(),
            identificacao: `T${t}-${String(a).padStart(2, '0')}${u}`,
            torre: String(t),
            bloco: '',
            andar: String(a),
            tipo: 'Padrão',
            fracaoIdeal: parseFloat(fracao.toFixed(4)),
          });
        }
      }
    }
    aplicarUnidades(list);
  };

  const valoresRateio = unidades.map((u) => calcularRateioUnidade(totalComFundos, u.fracaoIdeal, totalFracoes));
  const menor = valoresRateio.length ? Math.min(...valoresRateio) : 0;
  const maior = valoresRateio.length ? Math.max(...valoresRateio) : 0;
  const media = valoresRateio.length ? valoresRateio.reduce((a, b) => a + b, 0) / valoresRateio.length : 0;

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold text-[#201e5a]">Rateio por Unidade</h1>
        <p className="text-sm text-slate-500">Distribuição do budget + fundos pelas frações ideais</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-slate-600">Cenário base:</span>
        {CENARIOS.map((c) => (
          <button key={c.id} onClick={() => setCenarioAtivo(c.id)} className="rounded-lg px-3 py-1.5 text-sm font-semibold"
            style={{ background: cenarioAtivo === c.id ? '#201e5a' : 'white', color: cenarioAtivo === c.id ? 'white' : '#201e5a', border: '1px solid #201e5a' }}>
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-4">
        <KCard label="Budget do Cenário" value={moedaBRL(kpis.totalMensal)} />
        <KCard label="+ 13% (Fundos)" value={moedaBRL(totalComFundos)} />
        <KCard label="Total Frações" value={`${totalFracoes.toFixed(2)}%`} />
        <KCard label="Unidades" value={String(unidades.length)} />
      </div>

      {Math.abs(totalFracoes - 100) > 0.01 && unidades.length > 0 && (
        <div className="rounded-lg border-l-4 border-amber-500 bg-amber-50 p-3 text-sm text-amber-800">
          ⚠️ Soma das frações = {totalFracoes.toFixed(2)}% (esperado: 100%). O rateio considerará a soma real informada.
        </div>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <h3 className="mb-3 font-semibold text-[#201e5a]">Gerador Rápido</h3>
        <div className="grid gap-3 md:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs uppercase text-slate-500">Torres</label>
            <NumberInput value={torres} onChange={setTorres} />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase text-slate-500">Andares</label>
            <NumberInput value={andares} onChange={setAndares} />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase text-slate-500">Unidades/andar</label>
            <NumberInput value={unidPorAndar} onChange={setUnidPorAndar} />
          </div>
          <div className="flex items-end">
            <button onClick={gerar} className="w-full rounded bg-[#02b4d7] px-3 py-2 text-sm font-semibold text-white hover:bg-[#0095b8]">
              Gerar {torres * andares * unidPorAndar} unidades
            </button>
          </div>
        </div>
      </section>

      <div className="grid gap-3 md:grid-cols-3">
        <KCard label="Menor Rateio" value={moedaBRL(menor)} />
        <KCard label="Maior Rateio" value={moedaBRL(maior)} />
        <KCard label="Rateio Médio" value={moedaBRL(media)} />
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-2 py-2 text-left">Identificação</th>
              <th className="px-2 py-2">Torre</th>
              <th className="px-2 py-2">Bloco</th>
              <th className="px-2 py-2">Andar</th>
              <th className="px-2 py-2">Tipo</th>
              <th className="px-2 py-2">Fração %</th>
              <th className="px-2 py-2 text-right">Rateio/mês</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {unidades.map((u) => (
              <tr key={u.id} className="border-t border-slate-100">
                <td className="px-2 py-1"><TextInput value={u.identificacao} onChange={(v) => updateUnidade(u.id, { identificacao: v })} /></td>
                <td className="px-2 py-1 w-20"><TextInput value={u.torre} onChange={(v) => updateUnidade(u.id, { torre: v })} /></td>
                <td className="px-2 py-1 w-20"><TextInput value={u.bloco} onChange={(v) => updateUnidade(u.id, { bloco: v })} /></td>
                <td className="px-2 py-1 w-20"><TextInput value={u.andar} onChange={(v) => updateUnidade(u.id, { andar: v })} /></td>
                <td className="px-2 py-1 w-28"><TextInput value={u.tipo} onChange={(v) => updateUnidade(u.id, { tipo: v })} /></td>
                <td className="px-2 py-1 w-24"><NumberInput step={0.01} value={u.fracaoIdeal} onChange={(v) => updateUnidade(u.id, { fracaoIdeal: v })} /></td>
                <td className="px-2 py-1 text-right font-semibold text-[#201e5a]">
                  {moedaBRL(calcularRateioUnidade(totalComFundos, u.fracaoIdeal, totalFracoes))}
                </td>
                <td className="px-2 py-1">
                  <button onClick={() => removeUnidade(u.id)} className="rounded bg-red-100 px-2 py-0.5 text-xs text-red-700 hover:bg-red-200">✕</button>
                </td>
              </tr>
            ))}
            {unidades.length === 0 && (
              <tr><td colSpan={8} className="px-2 py-6 text-center text-sm text-slate-500">Nenhuma unidade cadastrada. Use o gerador rápido ou adicione manualmente.</td></tr>
            )}
          </tbody>
          {unidades.length > 0 && (
            <tfoot className="bg-slate-50 font-bold">
              <tr>
                <td colSpan={5} className="px-2 py-2 text-right">Totais</td>
                <td className="px-2 py-2 text-center">{totalFracoes.toFixed(2)}%</td>
                <td className="px-2 py-2 text-right text-[#201e5a]">{moedaBRL(valoresRateio.reduce((a, b) => a + b, 0))}</td>
                <td></td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      <button onClick={addUnidade} className="rounded bg-[#0077b6] px-3 py-1.5 text-sm font-semibold text-white hover:bg-[#005d8f]">
        + Adicionar Unidade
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
