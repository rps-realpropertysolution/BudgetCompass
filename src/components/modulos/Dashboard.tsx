import { useStore } from '@/store/useStore';
import { BENCHMARK_CUSTO_M2, CATEGORIAS_BUDGET } from '@/lib/constantes';
import { benchmarkStatus, calcularKPIs, calcularTotalPessoal } from '@/lib/calculos';
import { moedaBRL, percent } from '@/lib/formato';
import { KpiCard } from '@/components/common/KpiCard';
import { Wallet, Ruler, Users, TrendingUp } from 'lucide-react';
import type { CenarioOcupacao } from '@/types/budget';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const CORES = ['#201e5a', '#0077b6', '#02b4d7', '#97d8e8', '#15803d', '#d97706', '#dc2626', '#7c3aed', '#0d9488', '#65a30d', '#9333ea'];

const CENARIOS: { id: CenarioOcupacao; label: string }[] = [
  { id: 'cenario1', label: 'Cenário 1' },
  { id: 'cenario2', label: 'Cenário 2' },
  { id: 'cenario3', label: 'Cenário 3' },
];

export function Dashboard() {
  const emp = useStore((s) => s.empreendimento);
  const cargos = useStore((s) => s.cargos);
  const items = useStore((s) => s.budgetItems);
  const cenarioAtivo = useStore((s) => s.cenarioAtivo);
  const setCenarioAtivo = useStore((s) => s.setCenarioAtivo);

  const totalPessoal = calcularTotalPessoal(cargos);
  const kpis = calcularKPIs(items, cargos, emp, cenarioAtivo);
  const status = benchmarkStatus(kpis.custoM2, emp.tipo);
  const bench = BENCHMARK_CUSTO_M2[emp.tipo];

  const pieData = CATEGORIAS_BUDGET.map((cat) => {
    const valor = cat === 'Pessoal e Encargos'
      ? totalPessoal
      : items.filter((i) => i.categoria === cat && i.conta !== '605').reduce((a, i) => a + (i[cenarioAtivo] || 0), 0);
    return { name: cat, value: valor };
  }).filter((d) => d.value > 0);

  const barData = CATEGORIAS_BUDGET.map((cat) => {
    const itensCat = items.filter((i) => i.categoria === cat && i.conta !== '605');
    const previsto = cat === 'Pessoal e Encargos' ? totalPessoal : itensCat.reduce((a, i) => a + i.previsto2024, 0);
    const realizado = cat === 'Pessoal e Encargos' ? totalPessoal : itensCat.reduce((a, i) => a + i.realizadoAtual, 0);
    const cenario = cat === 'Pessoal e Encargos' ? totalPessoal : itensCat.reduce((a, i) => a + (i[cenarioAtivo] || 0), 0);
    return { categoria: cat.length > 18 ? cat.slice(0, 16) + '…' : cat, Previsto: previsto, Realizado: realizado, Cenário: cenario };
  });

  // posição do marcador 0–100% (0 = bench.min, 100 = bench.max), clamp 0–100, fora extrapola até 0/100
  const range = bench.max - bench.min;
  const markerPct = range > 0 ? Math.max(0, Math.min(100, ((kpis.custoM2 - bench.min) / range) * 100)) : 50;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-[#201e5a]">Dashboard</h1>
          <p className="text-sm text-slate-500">Indicadores e análises visuais</p>
        </div>
        <div className="flex gap-2">
          {CENARIOS.map((c) => (
            <button key={c.id} onClick={() => setCenarioAtivo(c.id)}
              className="rounded-lg px-3 py-1.5 text-sm font-semibold"
              style={{ background: cenarioAtivo === c.id ? '#201e5a' : 'white', color: cenarioAtivo === c.id ? 'white' : '#201e5a', border: '1px solid #201e5a' }}>
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <KpiCard icon={Wallet} label="Total Mensal" value={kpis.totalMensal} accent="#0077b6" />
        <KpiCard icon={Ruler} label="Custo / m²" value={kpis.custoM2} accent="#02b4d7" hint={`Bench ${emp.tipo}: R$ ${bench.min}–${bench.max}`} />
        <KpiCard icon={Users} label="% Pessoal" value={kpis.percentualPessoal} format="percent" accent="#7c3aed" />
        <KpiCard icon={TrendingUp} label="Total + Fundos" value={kpis.totalComEncargos} accent="#201e5a" />
      </div>

      {(status !== 'ok' || kpis.percentualPessoal > 60) && (
        <div className="space-y-2">
          {status === 'alto' && (
            <div className="rounded-lg border-l-4 border-red-500 bg-red-50 p-3 text-sm text-red-800">
              ⚠️ Custo/m² acima do benchmark para {emp.tipo}. Revise contratos e índices.
            </div>
          )}
          {status === 'baixo' && (
            <div className="rounded-lg border-l-4 border-amber-500 bg-amber-50 p-3 text-sm text-amber-800">
              ℹ️ Custo/m² abaixo do benchmark. Verifique se todos os serviços essenciais estão contemplados.
            </div>
          )}
          {kpis.percentualPessoal > 60 && (
            <div className="rounded-lg border-l-4 border-orange-500 bg-orange-50 p-3 text-sm text-orange-800">
              ⚠️ Pessoal representa {percent(kpis.percentualPessoal)} do budget — considere otimização de escalas e terceirização.
            </div>
          )}
        </div>
      )}

      {/* Barra de benchmark */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-semibold text-[#201e5a]">Benchmark de Custo/m² — {emp.tipo}</h3>
          <span className="text-sm font-bold text-[#201e5a]">{moedaBRL(kpis.custoM2)}/m²</span>
        </div>
        <div className="relative h-6 w-full rounded-full" style={{ background: 'linear-gradient(90deg, #22c55e 0%, #facc15 50%, #ef4444 100%)' }}>
          <div className="absolute top-0 h-6 w-1 bg-[#201e5a]" style={{ left: `${markerPct}%`, transform: 'translateX(-50%)' }} />
          <div className="absolute -bottom-5 text-xs font-bold text-[#201e5a]" style={{ left: `${markerPct}%`, transform: 'translateX(-50%)' }}>▲</div>
        </div>
        <div className="mt-6 flex justify-between text-xs text-slate-500">
          <span>R$ {bench.min}/m²</span>
          <span>R$ {bench.max}/m²</span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="mb-3 font-semibold text-[#201e5a]">Distribuição por Categoria — {CENARIOS.find(c => c.id === cenarioAtivo)?.label}</h3>
          <ResponsiveContainer width="100%" height={320}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={110} label={(d) => `${(((d as { value: number }).value / kpis.totalMensal) * 100).toFixed(0)}%`}>
                {pieData.map((_, i) => <Cell key={i} fill={CORES[i % CORES.length]} />)}
              </Pie>
              <Tooltip formatter={(v) => moedaBRL(Number(v))} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="mb-3 font-semibold text-[#201e5a]">Previsto × Realizado × Cenário</h3>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="categoria" tick={{ fontSize: 9 }} angle={-30} textAnchor="end" height={60} />
              <YAxis tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 10 }} />
              <Tooltip formatter={(v) => moedaBRL(Number(v))} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="Previsto" fill="#97d8e8" />
              <Bar dataKey="Realizado" fill="#0077b6" />
              <Bar dataKey="Cenário" fill="#201e5a" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
