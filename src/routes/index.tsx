import { createFileRoute } from '@tanstack/react-router';
import { useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { Sidebar } from '@/components/Sidebar';
import { Empreendimento } from '@/components/modulos/Empreendimento';
import { Equipes } from '@/components/modulos/Equipes';
import { Budget } from '@/components/modulos/Budget';
import { Laudos } from '@/components/modulos/Laudos';
import { Dashboard } from '@/components/modulos/Dashboard';
import { Rateio } from '@/components/modulos/Rateio';
import { Relatorios } from '@/components/modulos/Relatorios';
import { Activity } from 'lucide-react';

export const Route = createFileRoute('/')({
  component: Index,
});

const ABA_TITULO = [
  'Empreendimento',
  'Equipes',
  'Budget',
  'Laudos',
  'Dashboard',
  'Rateio',
  'Relatórios',
];

function Index() {
  const aba = useStore((s) => s.abaAtiva);
  const emp = useStore((s) => s.empreendimento);
  const cenario = useStore((s) => s.cenarioAtivo);
  const hydrate = useStore((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const dataFmt = emp.dataEstudo
    ? new Date(emp.dataEstudo + 'T00:00:00').toLocaleDateString('pt-BR')
    : '—';

  return (
    <div className="min-h-screen executive-grid">
      <Sidebar />
      <main className="ml-64">
        {/* Executive Header */}
        <header
          className="relative overflow-hidden bg-board-gradient shadow-executive"
          style={{ color: 'white' }}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(45deg, white 0, white 1px, transparent 1px, transparent 22px)',
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(2,180,215,0.45) 0%, transparent 70%)',
            }}
          />

          <div className="relative mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5 md:px-8">
            <div>
              <div
                className="text-[10px] font-bold uppercase tracking-[0.32em]"
                style={{ color: '#e4a82c' }}
              >
                RPS Global · Budget System
              </div>
              <h1 className="mt-1 text-xl font-extrabold leading-tight md:text-2xl">
                {emp.nome || 'Novo Estudo de Budget'}
              </h1>
              <div
                className="mt-0.5 text-xs"
                style={{ color: 'rgba(204,235,243,0.85)' }}
              >
                {ABA_TITULO[aba]}
                {emp.endereco ? ` · ${emp.endereco}` : ''}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Chip label="Cenário" value={cenario.replace('cenario', 'Cenário ')} />
              <Chip label="Tipo" value={emp.tipo} />
              <Chip label="Data" value={dataFmt} />
              <div
                className="flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-semibold"
                style={{
                  background: 'rgba(2,180,215,0.18)',
                  border: '1px solid rgba(2,180,215,0.4)',
                  color: '#ccebf3',
                }}
              >
                <Activity size={14} className="glow-cyan" />
                Auto-save ativo
              </div>
            </div>
          </div>
        </header>

        <div className="p-6 md:p-8">
          <div key={aba} className="mx-auto max-w-7xl float-in">
            {aba === 0 && <Empreendimento />}
            {aba === 1 && <Equipes />}
            {aba === 2 && <Budget />}
            {aba === 3 && <Laudos />}
            {aba === 4 && <Dashboard />}
            {aba === 5 && <Rateio />}
            {aba === 6 && <Relatorios />}
          </div>
        </div>
      </main>
    </div>
  );
}

function Chip({ label, value }: { label: string; value: string }) {
  return (
    <div
      className="rounded-md px-3 py-1.5 text-xs"
      style={{
        background: 'rgba(255,255,255,0.08)',
        border: '1px solid rgba(255,255,255,0.18)',
        backdropFilter: 'blur(6px)',
      }}
    >
      <span
        className="mr-1.5 font-bold uppercase tracking-wider"
        style={{ color: '#97d8e8', fontSize: 9 }}
      >
        {label}
      </span>
      <span className="font-semibold" style={{ color: '#ffffff' }}>
        {value}
      </span>
    </div>
  );
}
