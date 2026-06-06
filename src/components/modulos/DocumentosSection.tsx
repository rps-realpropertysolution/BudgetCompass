import { useState } from 'react';
import { useStore } from '@/store/useStore';
import type { CategoriaDocumento, DocumentoEmpreendimento } from '@/types/budget';
import {
  FileText,
  ScrollText,
  Ruler,
  ClipboardCheck,
  Files,
  Sparkles,
  Upload,
  Trash2,
  Loader2,
  Download,
} from 'lucide-react';

const CATEGORIAS: { id: CategoriaDocumento; label: string; Icon: typeof FileText; desc: string }[] = [
  { id: 'projetos', label: 'Projetos', Icon: FileText, desc: 'Arquitetônico, hidráulico, elétrico, AVCB' },
  { id: 'convencao', label: 'Convenção', Icon: ScrollText, desc: 'Convenção condominial e regimento' },
  { id: 'quadro_areas', label: 'Quadro de Áreas', Icon: Ruler, desc: 'Memorial e quadro de áreas NBR' },
  { id: 'checklist_campo', label: 'Check-list de Campo', Icon: ClipboardCheck, desc: 'Levantamento operacional in loco' },
  { id: 'outros', label: 'Outros', Icon: Files, desc: 'Documentos complementares' },
];

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB por arquivo

function bytesParaTexto(b: number) {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(2)} MB`;
}

async function arquivoParaBase64(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  let binary = '';
  const bytes = new Uint8Array(buf);
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

export function DocumentosSection() {
  const empreendimento = useStore((s) => s.empreendimento);
  const documentos = useStore((s) => s.documentos);
  const addDocumento = useStore((s) => s.addDocumento);
  const updateDocumento = useStore((s) => s.updateDocumento);
  const removeDocumento = useStore((s) => s.removeDocumento);
  const analiseIA = useStore((s) => s.analiseIA);
  const setAnaliseIA = useStore((s) => s.setAnaliseIA);

  const [carregando, setCarregando] = useState<CategoriaDocumento | null>(null);
  const [erroUpload, setErroUpload] = useState<string | null>(null);
  const [analisando, setAnalisando] = useState(false);
  const [erroIA, setErroIA] = useState<string | null>(null);

  const handleUpload = async (cat: CategoriaDocumento, files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErroUpload(null);
    setCarregando(cat);
    try {
      for (const file of Array.from(files)) {
        if (file.size > MAX_BYTES) {
          setErroUpload(`Arquivo "${file.name}" excede 5 MB.`);
          continue;
        }
        const isTexto = /^(text\/|application\/json|application\/xml)/.test(file.type);
        const base64 = await arquivoParaBase64(file);
        const conteudoTexto = isTexto ? await file.text() : undefined;
        addDocumento({
          nome: file.name,
          categoria: cat,
          mimeType: file.type || 'application/octet-stream',
          tamanho: file.size,
          observacoes: '',
          conteudoBase64: base64,
          conteudoTexto,
        });
      }
    } finally {
      setCarregando(null);
    }
  };

  const baixar = (doc: DocumentoEmpreendimento) => {
    if (!doc.conteudoBase64) return;
    const bin = atob(doc.conteudoBase64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    const blob = new Blob([arr], { type: doc.mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = doc.nome;
    a.click();
    URL.revokeObjectURL(url);
  };

  const gerarAnalise = async () => {
    setErroIA(null);
    setAnalisando(true);
    try {
      const resp = await fetch('/api/analise-documentos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          empreendimento,
          documentos: documentos.map((d) => ({
            nome: d.nome,
            categoria: d.categoria,
            mimeType: d.mimeType,
            tamanho: d.tamanho,
            observacoes: d.observacoes,
            conteudoTexto: d.conteudoTexto,
          })),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setErroIA(data.error || 'Falha ao gerar análise.');
        return;
      }
      setAnaliseIA({
        conteudoMarkdown: data.conteudoMarkdown,
        modelo: data.modelo,
        geradoEm: data.geradoEm,
      });
    } catch (e) {
      setErroIA((e as Error).message);
    } finally {
      setAnalisando(false);
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold" style={{ color: '#201e5a' }}>
            Documentos & Análise IA
          </h2>
          <p className="text-xs text-slate-500">
            Centralize projetos, convenção, quadro de áreas e check-list de campo. A IA cruza com benchmarks de mercado e propõe diferenciais.
          </p>
        </div>
        <button
          onClick={gerarAnalise}
          disabled={analisando}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white shadow disabled:opacity-60"
          style={{ background: 'linear-gradient(135deg, #0d1550, #02b4d7)' }}
        >
          {analisando ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
          {analisando ? 'Analisando...' : 'Gerar Raio-X com IA'}
        </button>
      </div>

      {erroUpload && (
        <div className="mb-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{erroUpload}</div>
      )}

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {CATEGORIAS.map(({ id, label, Icon, desc }) => {
          const docs = documentos.filter((d) => d.categoria === id);
          const isLoading = carregando === id;
          return (
            <div key={id} className="flex flex-col rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-start gap-3">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                  style={{ background: 'linear-gradient(135deg, #0d1550, #201e5a)' }}
                >
                  <Icon size={18} color="#ffffff" />
                </span>
                <div className="flex-1">
                  <div className="font-semibold text-[#201e5a]">{label}</div>
                  <div className="text-xs text-slate-500">{desc}</div>
                </div>
              </div>

              <label className="mt-3 inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-[#02b4d7] bg-white px-3 py-2 text-xs font-medium text-[#0077b6] hover:bg-[#eaf6fb]">
                {isLoading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                {isLoading ? 'Carregando...' : 'Anexar arquivos'}
                <input
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => handleUpload(id, e.target.files)}
                />
              </label>

              <ul className="mt-3 space-y-2">
                {docs.length === 0 && (
                  <li className="text-xs italic text-slate-400">Nenhum arquivo anexado.</li>
                )}
                {docs.map((d) => (
                  <li key={d.id} className="rounded-md border border-slate-200 bg-white p-2 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium text-slate-800" title={d.nome}>
                          {d.nome}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {bytesParaTexto(d.tamanho)} · {new Date(d.dataUpload).toLocaleDateString('pt-BR')}
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => baixar(d)}
                          className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-[#0077b6]"
                          title="Baixar"
                        >
                          <Download size={14} />
                        </button>
                        <button
                          onClick={() => removeDocumento(d.id)}
                          className="rounded p-1 text-red-500 hover:bg-red-50"
                          title="Remover"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <input
                      type="text"
                      placeholder="Observações..."
                      value={d.observacoes}
                      onChange={(e) => updateDocumento(d.id, { observacoes: e.target.value })}
                      className="mt-1 w-full rounded border border-slate-200 bg-slate-50 px-2 py-1 text-xs"
                    />
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {erroIA && (
        <div className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{erroIA}</div>
      )}

      {analiseIA && (
        <div className="mt-5 rounded-xl border border-[#02b4d7]/40 bg-gradient-to-br from-[#eaf6fb] to-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-[#0077b6]" />
              <h3 className="font-bold text-[#201e5a]">Raio-X & Benchmarking — IA</h3>
            </div>
            <div className="text-xs text-slate-500">
              {new Date(analiseIA.geradoEm).toLocaleString('pt-BR')} · {analiseIA.modelo}
            </div>
          </div>
          <article className="prose prose-sm max-w-none whitespace-pre-wrap text-slate-800">
            {analiseIA.conteudoMarkdown}
          </article>
          <div className="mt-3 flex justify-end">
            <button
              onClick={() => setAnaliseIA(null)}
              className="text-xs font-medium text-slate-500 hover:text-red-600"
            >
              Limpar análise
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
