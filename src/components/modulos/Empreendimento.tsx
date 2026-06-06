import { useStore } from '@/store/useStore';
import { TextInput, NumberInput } from '@/components/common/Inputs';
import type { TipoContato, TipoEmpreendimento, TipoEstudo } from '@/types/budget';
import { moedaBRL } from '@/lib/formato';
import { calcularTotalPessoal } from '@/lib/calculos';
import { useState, type ComponentType } from 'react';
import { Building2, Repeat, type LucideProps } from 'lucide-react';
import { DocumentosSection } from './DocumentosSection';

const TIPOS: TipoEmpreendimento[] = ['Corporativo', 'Logístico', 'Multifamily', 'Misto'];
const TIPOS_CONTATO: TipoContato[] = ['cliente', 'proprietario', 'sindico', 'responsavel', 'outro'];

export function Empreendimento() {
  const emp = useStore((s) => s.empreendimento);
  const setEmp = useStore((s) => s.setEmpreendimento);
  const contatos = useStore((s) => s.contatos);
  const addContato = useStore((s) => s.addContato);
  const updateContato = useStore((s) => s.updateContato);
  const removeContato = useStore((s) => s.removeContato);
  const salvarEstudo = useStore((s) => s.salvarEstudo);
  const estudosSalvos = useStore((s) => s.estudosSalvos);
  const carregarEstudo = useStore((s) => s.carregarEstudo);
  const excluirEstudo = useStore((s) => s.excluirEstudo);
  const cargos = useStore((s) => s.cargos);
  const [flash, setFlash] = useState(false);
  const [showSalvos, setShowSalvos] = useState(false);

  const salvar = () => {
    salvarEstudo();
    setFlash(true);
    setTimeout(() => setFlash(false), 1500);
  };

  const setTipoEstudo = (t: TipoEstudo) => setEmp({ tipoEstudo: t });

  return (
    <div className="space-y-6">
      <Header title="Empreendimento" subtitle="Cadastro completo do imóvel e contatos" />

      {/* Tipo de estudo */}
      <Section title="Tipo de Estudo">
        <div className="grid gap-4 md:grid-cols-2">
          <EstudoCard
            Icon={Building2}
            title="Estudo do Zero"
            desc="Empreendimento novo, sem histórico operacional. Parte de premissas e benchmarks."
            active={emp.tipoEstudo === 'novo'}
            onClick={() => setTipoEstudo('novo')}
          />
          <EstudoCard
            Icon={Repeat}
            title="Estudo de Transição"
            desc="Empreendimento em operação. Considera dados históricos e realocação."
            active={emp.tipoEstudo === 'transicao'}
            onClick={() => setTipoEstudo('transicao')}
          />
        </div>
      </Section>

      <Section title="Identificação">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Nome do Empreendimento">
            <TextInput value={emp.nome} onChange={(v) => setEmp({ nome: v })} />
          </Field>
          <Field label="Endereço">
            <TextInput value={emp.endereco} onChange={(v) => setEmp({ endereco: v })} />
          </Field>
          <Field label="Tipo">
            <select
              value={emp.tipo}
              onChange={(e) => setEmp({ tipo: e.target.value as TipoEmpreendimento })}
              className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-sm"
            >
              {TIPOS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </Field>
          <Field label="Data do Estudo">
            <TextInput type="date" value={emp.dataEstudo} onChange={(v) => setEmp({ dataEstudo: v })} />
          </Field>
          <Field label="Proprietário">
            <TextInput value={emp.proprietario} onChange={(v) => setEmp({ proprietario: v })} />
          </Field>
          <Field label="Síndico">
            <TextInput value={emp.sindico} onChange={(v) => setEmp({ sindico: v })} />
          </Field>
          <Field label="Responsável Técnico">
            <TextInput value={emp.responsavelTecnico} onChange={(v) => setEmp({ responsavelTecnico: v })} />
          </Field>
        </div>
      </Section>

      <Section title="Estrutura Física">
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Qtd. Unidades"><NumberInput value={emp.quantidadeUnidades} onChange={(v) => setEmp({ quantidadeUnidades: v })} /></Field>
          <Field label="Área Total (m²)"><NumberInput value={emp.areaTotal} onChange={(v) => setEmp({ areaTotal: v })} /></Field>
          <Field label="Área Construída (m²)"><NumberInput value={emp.areaConstruida} onChange={(v) => setEmp({ areaConstruida: v })} /></Field>
          <Field label="Área Comum (m²)"><NumberInput value={emp.areaComum} onChange={(v) => setEmp({ areaComum: v })} /></Field>
          <Field label="Área Verde (m²)"><NumberInput value={emp.areaVerde} onChange={(v) => setEmp({ areaVerde: v })} /></Field>
          <Field label="Qtd. Torres"><NumberInput value={emp.quantidadeTorres} onChange={(v) => setEmp({ quantidadeTorres: v })} /></Field>
          <Field label="Qtd. Elevadores"><NumberInput value={emp.quantidadeElevadores} onChange={(v) => setEmp({ quantidadeElevadores: v })} /></Field>
          <Field label="Qtd. Acessos"><NumberInput value={emp.quantidadeAcessos} onChange={(v) => setEmp({ quantidadeAcessos: v })} /></Field>
          <Field label="Qtd. Garagens"><NumberInput value={emp.quantidadeGaragens} onChange={(v) => setEmp({ quantidadeGaragens: v })} /></Field>
          <Field label="Usuários/dia"><NumberInput value={emp.usuariosDia} onChange={(v) => setEmp({ usuariosDia: v })} /></Field>
          <Field label="% Ocupação Atual"><NumberInput value={emp.percentualOcupacaoAtual} onChange={(v) => setEmp({ percentualOcupacaoAtual: v })} /></Field>
        </div>
      </Section>

      <Section title="Características">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          <Check label="Condomínio" checked={emp.ehCondominio} onChange={(v) => setEmp({ ehCondominio: v })} />
          <Check label="Subcondomínios" checked={emp.ehSubcondominio} onChange={(v) => setEmp({ ehSubcondominio: v })} />
          <Check label="Associação" checked={emp.ehAssociacao} onChange={(v) => setEmp({ ehAssociacao: v })} />
          <Check label="Mall" checked={emp.ehMall} onChange={(v) => setEmp({ ehMall: v })} />
        </div>
        <div className="mt-4">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Observações</label>
          <textarea
            value={emp.observacoes}
            onChange={(e) => setEmp({ observacoes: e.target.value })}
            rows={3}
            className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-sm"
          />
        </div>
      </Section>

      <Section title="Contatos">
        <div className="space-y-3">
          {contatos.map((c) => (
            <div key={c.id} className="grid grid-cols-1 gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 md:grid-cols-7">
              <select
                value={c.tipo}
                onChange={(e) => updateContato(c.id, { tipo: e.target.value as TipoContato })}
                className="rounded border border-slate-300 bg-white px-2 py-1 text-sm capitalize"
              >
                {TIPOS_CONTATO.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <TextInput value={c.nome} onChange={(v) => updateContato(c.id, { nome: v })} placeholder="Nome" />
              <TextInput value={c.celular} onChange={(v) => updateContato(c.id, { celular: v })} placeholder="Celular" />
              <TextInput value={c.email} onChange={(v) => updateContato(c.id, { email: v })} placeholder="Email" />
              <TextInput value={c.empresa} onChange={(v) => updateContato(c.id, { empresa: v })} placeholder="Empresa" />
              <TextInput value={c.cargo} onChange={(v) => updateContato(c.id, { cargo: v })} placeholder="Cargo" />
              <button onClick={() => removeContato(c.id)} className="rounded bg-red-100 px-2 py-1 text-sm text-red-700 hover:bg-red-200">Remover</button>
            </div>
          ))}
          <button onClick={addContato} className="rounded bg-[#0077b6] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#005d8f]">
            + Adicionar Contato
          </button>
        </div>
      </Section>

      <DocumentosSection />

      <Section title={`Estudos Salvos (${estudosSalvos.length})`}>
        <button onClick={() => setShowSalvos((v) => !v)} className="mb-3 text-sm font-medium text-[#0077b6] hover:underline">
          {showSalvos ? 'Ocultar' : 'Mostrar'} lista
        </button>
        {showSalvos && (
          <div className="space-y-2">
            {estudosSalvos.length === 0 && <p className="text-sm text-slate-500">Nenhum estudo salvo ainda.</p>}
            {estudosSalvos.map((e) => (
              <div key={e.id} className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3">
                <div>
                  <div className="font-semibold text-[#201e5a]">{e.nome}</div>
                  <div className="text-xs text-slate-500">
                    {e.tipo} · {e.tipoEstudo} · {new Date(e.dataSalvamento).toLocaleString('pt-BR')}
                  </div>
                  <div className="mt-1 text-sm text-slate-700">
                    Total mensal: <strong>{moedaBRL(e.resumo.totalMensal)}</strong> · Headcount: {e.resumo.headcount} · Área: {e.resumo.areaTotal}m²
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => carregarEstudo(e.id)} className="rounded bg-[#02b4d7] px-3 py-1 text-sm font-medium text-white hover:bg-[#0095b8]">Carregar</button>
                  <button onClick={() => excluirEstudo(e.id)} className="rounded bg-red-100 px-3 py-1 text-sm text-red-700 hover:bg-red-200">Excluir</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      <div className="flex items-center gap-3">
        <button
          onClick={salvar}
          className="rounded-lg bg-[#201e5a] px-5 py-2.5 font-semibold text-white shadow hover:bg-[#0d1550]"
        >
          💾 Salvar Cadastro
        </button>
        {flash && (
          <span className="rounded-md bg-green-100 px-3 py-2 text-sm font-medium text-green-800">
            ✓ Estudo salvo com sucesso · {cargos.length} cargos · {moedaBRL(calcularTotalPessoal(cargos))} pessoal
          </span>
        )}
      </div>
    </div>
  );
}

function Header({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="border-b border-slate-200 pb-4">
      <h1 className="text-2xl font-bold" style={{ color: '#201e5a' }}>{title}</h1>
      <p className="text-sm text-slate-500">{subtitle}</p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold" style={{ color: '#201e5a' }}>{title}</h2>
      {children}
    </section>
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

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-[#0077b6]" />
      <span>{label}</span>
    </label>
  );
}

function EstudoCard({ Icon, title, desc, active, onClick }: { Icon: ComponentType<LucideProps>; title: string; desc: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="group flex items-start gap-4 rounded-xl border p-4 text-left transition-all"
      style={{
        borderColor: active ? '#02b4d7' : '#e2e8f0',
        background: active ? 'linear-gradient(135deg, #eaf6fb, #ccebf3)' : 'white',
        boxShadow: active ? '0 4px 16px rgba(2,180,215,0.28)' : 'none',
      }}
    >
      <span
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105"
        style={{
          background: active
            ? 'linear-gradient(135deg, #02b4d7, #0077b6)'
            : 'linear-gradient(135deg, #0d1550, #201e5a)',
          boxShadow: active
            ? '0 6px 16px rgba(2,180,215,0.45)'
            : '0 4px 10px rgba(13,21,80,0.25)',
        }}
      >
        <Icon size={24} color="#ffffff" strokeWidth={2.2} />
      </span>
      <div>
        <div className="font-bold text-[#201e5a]">{title}</div>
        <div className="mt-1 text-sm text-slate-600">{desc}</div>
      </div>
    </button>
  );
}
