export const moedaBRL = (v: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(
    Number.isFinite(v) ? v : 0,
  );

export const percent = (v: number, casas = 1) =>
  `${(Number.isFinite(v) ? v : 0).toFixed(casas)}%`;

export const gerarId = () =>
  `id_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

export const num = (v: unknown, fallback = 0): number => {
  const n = typeof v === 'string' ? parseFloat(v.replace(',', '.')) : Number(v);
  return Number.isFinite(n) ? n : fallback;
};

export const hojeISO = () => new Date().toISOString().split('T')[0];
