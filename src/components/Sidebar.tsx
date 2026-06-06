import { useStore } from '@/store/useStore';
import { RpsLogo } from './relatorio/RpsLogo';
import {
  Building2,
  Users,
  Wallet,
  ClipboardList,
  BarChart3,
  Calculator,
  FileText,
  type LucideIcon,
} from 'lucide-react';

const ABAS: { icon: LucideIcon; label: string }[] = [
  { icon: Building2, label: 'Empreendimento' },
  { icon: Users, label: 'Equipes' },
  { icon: Wallet, label: 'Budget' },
  { icon: ClipboardList, label: 'Laudos' },
  { icon: BarChart3, label: 'Dashboard' },
  { icon: Calculator, label: 'Rateio' },
  { icon: FileText, label: 'Relatórios' },
];

export function Sidebar() {
  const abaAtiva = useStore((s) => s.abaAtiva);
  const setAbaAtiva = useStore((s) => s.setAbaAtiva);
  const emp = useStore((s) => s.empreendimento);

  return (
    <aside
      className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col bg-sidebar-gradient"
      style={{ borderRight: '1px solid rgba(2,180,215,0.15)' }}
    >
      <div
        className="px-5 py-5"
        style={{
          background: 'linear-gradient(180deg, rgba(2,180,215,0.10), transparent)',
          borderBottom: '1px solid rgba(2,180,215,0.12)',
        }}
      >
        <RpsLogo width={196} height={52} />
        <div
          className="mt-3 text-[10px] font-semibold uppercase tracking-[0.28em]"
          style={{ color: '#e4a82c' }}
        >
          Budget System
        </div>
      </div>

      <nav className="mt-3 flex-1 overflow-y-auto py-2">
        {ABAS.map((aba, i) => {
          const Icon = aba.icon;
          const active = abaAtiva === i;
          return (
            <button
              key={aba.label}
              onClick={() => setAbaAtiva(i)}
              className="group relative flex w-full items-center gap-3 px-5 py-2.5 text-left text-sm font-medium transition-all"
              style={{
                background: active
                  ? 'linear-gradient(90deg, rgba(2,180,215,0.28) 0%, rgba(2,180,215,0.06) 60%, transparent 100%)'
                  : 'transparent',
                color: active ? '#ffffff' : 'rgba(204,235,243,0.72)',
              }}
              onMouseEnter={(e) => {
                if (!active) {
                  e.currentTarget.style.color = '#ffffff';
                  e.currentTarget.style.background =
                    'linear-gradient(90deg, rgba(151,216,232,0.10), transparent)';
                }
              }}
              onMouseLeave={(e) => {
                if (!active) {
                  e.currentTarget.style.color = 'rgba(204,235,243,0.72)';
                  e.currentTarget.style.background = 'transparent';
                }
              }}
            >
              <span
                aria-hidden
                className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r"
                style={{
                  background: active
                    ? 'linear-gradient(180deg,#02b4d7,#0077b6)'
                    : 'transparent',
                  boxShadow: active ? '0 0 10px rgba(2,180,215,0.7)' : 'none',
                }}
              />
              <span
                className="flex h-8 w-8 items-center justify-center rounded-md"
                style={{
                  background: active
                    ? 'linear-gradient(135deg, rgba(2,180,215,0.35), rgba(0,119,182,0.25))'
                    : 'rgba(255,255,255,0.04)',
                  border: active
                    ? '1px solid rgba(2,180,215,0.5)'
                    : '1px solid rgba(151,216,232,0.08)',
                }}
              >
                <Icon size={16} strokeWidth={2.1} />
              </span>
              <span className="tracking-wide">{aba.label}</span>
            </button>
          );
        })}
      </nav>

      <div
        className="m-3 rounded-lg p-3"
        style={{
          background:
            'linear-gradient(135deg, rgba(255,255,255,0.06), rgba(2,180,215,0.04))',
          border: '1px solid rgba(2,180,215,0.18)',
        }}
      >
        <div
          className="text-[9px] font-bold uppercase tracking-[0.22em]"
          style={{ color: '#e4a82c' }}
        >
          Estudo Atual
        </div>
        <div
          className="mt-1 truncate text-sm font-semibold"
          style={{ color: '#ffffff' }}
          title={emp.nome || 'Sem nome'}
        >
          {emp.nome || '— sem nome —'}
        </div>
        <div
          className="mt-0.5 text-[10px]"
          style={{ color: 'rgba(151,216,232,0.7)' }}
        >
          {emp.tipo} · {emp.tipoEstudo === 'novo' ? 'Do Zero' : 'Transição'}
        </div>
      </div>

      <div
        className="border-t px-5 py-3 text-[10px] uppercase tracking-[0.18em]"
        style={{
          borderColor: 'rgba(2,180,215,0.12)',
          color: 'rgba(151,216,232,0.55)',
        }}
      >
        RPS · v2.0 · {new Date().getFullYear()}
      </div>
    </aside>
  );
}
