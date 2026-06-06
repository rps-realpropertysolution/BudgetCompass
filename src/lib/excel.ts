import * as XLSX from 'xlsx';
import ExcelJS from 'exceljs';
import type { BudgetItem, Cargo, KPIs, Laudo } from '@/types/budget';
import { calcularCustoMensalCargo, custoAnualLaudo } from './calculos';

export function exportarExcel(args: {
  budgetItems: BudgetItem[];
  cargos: Cargo[];
  laudos: Laudo[];
  kpis: KPIs;
  totalPessoal: number;
  nomeArquivo: string;
}) {
  const { budgetItems, cargos, laudos, kpis, totalPessoal, nomeArquivo } = args;
  const wb = XLSX.utils.book_new();

  const budgetRows = budgetItems.map((b) => ({
    Conta: b.conta,
    Descrição: b.descricao,
    Tipo: b.tipo,
    Previsto: b.conta === '605' ? totalPessoal : b.previsto2024,
    Realizado: b.conta === '605' ? totalPessoal : b.realizadoAtual,
    'Cenário 1': b.conta === '605' ? totalPessoal : b.cenario1,
    'Cenário 2': b.conta === '605' ? totalPessoal : b.cenario2,
    'Cenário 3': b.conta === '605' ? totalPessoal : b.cenario3,
    Índice: b.indiceReajuste,
    Obs: b.observacoes,
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(budgetRows), 'Budget');

  const eqRows = cargos.map((c) => ({
    Categoria: c.categoria,
    Função: c.funcao,
    Escala: c.escala,
    'Salário Base': c.salarioBase,
    'Encargos %': c.encargos * 100,
    'Benefícios/p': c.beneficios,
    'Outros Custos': c.outrosCustos,
    Qtd: c.quantidade,
    'Custo Total': calcularCustoMensalCargo(c),
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(eqRows), 'Equipes');

  const lRows = laudos.map((l) => ({
    Nome: l.nome,
    Categoria: l.categoria,
    Periodicidade: l.periodicidade,
    'Base Legal': l.baseLegal,
    'Custo Estimado': l.custoEstimado,
    'Custo Anual': custoAnualLaudo(l),
    'Mês Vencimento': l.mesVencimento,
    Ativo: l.ativo ? 'Sim' : 'Não',
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(lRows), 'Laudos');

  const kRows = [
    { Indicador: 'Total Mensal', Valor: kpis.totalMensal },
    { Indicador: 'Custo por Unidade', Valor: kpis.custoUnidade },
    { Indicador: 'Custo por m²', Valor: kpis.custoM2 },
    { Indicador: '% Pessoal', Valor: kpis.percentualPessoal },
    { Indicador: 'Fundo de Reserva (5%)', Valor: kpis.fundoReserva },
    { Indicador: 'Contingência (5%)', Valor: kpis.fundoContingencia },
    { Indicador: 'Inadimplência (3%)', Valor: kpis.inadimplencia },
    { Indicador: 'Total + Fundos (13%)', Valor: kpis.totalComEncargos },
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(kRows), 'KPIs');

  XLSX.writeFile(wb, nomeArquivo);
}

// ===== Cenários Consolidados — Excel com identidade visual RPS =====
const RPS = {
  navy: 'FF0D1550',
  navyAlt: 'FF201E5A',
  cyan: 'FF02B4D7',
  ice: 'FFEAF6FB',
  gold: 'FFE4A82C',
  white: 'FFFFFFFF',
  slate: 'FFE2E8F0',
  slateMuted: 'FFF8FAFC',
  text: 'FF0F172A',
};

const TIPO_FILL: Record<string, string> = {
  Contrato: 'FF0077B6',
  Avulso: 'FFD97706',
  Tarifa: 'FF15803D',
  CLT: 'FF7C3AED',
};

export async function exportarConsolidadoExcel(args: {
  budgetItems: BudgetItem[];
  totalPessoal: number;
  categorias: readonly string[];
  empNome: string;
  empTipo: string;
  dataEstudo: string;
  nomeArquivo: string;
}) {
  const { budgetItems, totalPessoal, categorias, empNome, empTipo, dataEstudo, nomeArquivo } = args;

  const wb = new ExcelJS.Workbook();
  wb.creator = 'RPS Budget System';
  wb.created = new Date();
  const ws = wb.addWorksheet('Cenários Consolidados', {
    pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: { left: 0.4, right: 0.4, top: 0.5, bottom: 0.5, header: 0.2, footer: 0.2 } },
    views: [{ state: 'frozen', ySplit: 6 }],
  });

  ws.columns = [
    { width: 10 }, { width: 48 }, { width: 12 },
    { width: 16 }, { width: 16 }, { width: 16 }, { width: 16 }, { width: 16 },
  ];

  // ===== Cabeçalho institucional =====
  ws.mergeCells('A1:H1');
  const t1 = ws.getCell('A1');
  t1.value = 'RPS GLOBAL · BUDGET SYSTEM';
  t1.font = { name: 'Calibri', size: 11, bold: true, color: { argb: RPS.gold } };
  t1.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  t1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: RPS.navy } };
  ws.getRow(1).height = 22;

  ws.mergeCells('A2:H2');
  const t2 = ws.getCell('A2');
  t2.value = 'Cenários Consolidados — Versão Cliente';
  t2.font = { name: 'Calibri', size: 18, bold: true, color: { argb: RPS.white } };
  t2.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  t2.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: RPS.navyAlt } };
  ws.getRow(2).height = 30;

  ws.mergeCells('A3:H3');
  const t3 = ws.getCell('A3');
  t3.value = `Empreendimento: ${empNome || '—'}   ·   Tipo: ${empTipo || '—'}   ·   Data do Estudo: ${dataEstudo || '—'}   ·   Emitido em: ${new Date().toLocaleDateString('pt-BR')}`;
  t3.font = { name: 'Calibri', size: 10, color: { argb: 'FFCBD5E1' } };
  t3.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  t3.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: RPS.navyAlt } };
  ws.getRow(3).height = 20;

  // Faixa ciano divisória
  ws.mergeCells('A4:H4');
  ws.getRow(4).height = 4;
  ws.getCell('A4').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: RPS.cyan } };

  // Linha vazia
  ws.getRow(5).height = 8;

  // ===== Cabeçalho da tabela =====
  const headerRow = ws.getRow(6);
  const headers = ['Conta', 'Descrição', 'Tipo', 'Previsto', 'Realizado', 'Cenário 1', 'Cenário 2', 'Cenário 3'];
  headers.forEach((h, i) => {
    const cell = headerRow.getCell(i + 1);
    cell.value = h;
    cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: RPS.white } };
    cell.alignment = { vertical: 'middle', horizontal: i < 3 ? 'left' : 'right', indent: 1 };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: RPS.navy } };
    cell.border = {
      top: { style: 'thin', color: { argb: RPS.navy } },
      bottom: { style: 'medium', color: { argb: RPS.cyan } },
      left: { style: 'thin', color: { argb: RPS.navy } },
      right: { style: 'thin', color: { argb: RPS.navy } },
    };
  });
  headerRow.height = 24;

  const moneyFmt = 'R$ #,##0.00;[Red]-R$ #,##0.00';

  let rIdx = 7;
  let totPrev = 0, totReal = 0, tot1 = 0, tot2 = 0, tot3 = 0;

  for (const cat of categorias) {
    const lista = budgetItems.filter((i) => i.categoria === cat);
    if (!lista.length) continue;

    // Cabeçalho da categoria
    ws.mergeCells(`A${rIdx}:H${rIdx}`);
    const catCell = ws.getCell(`A${rIdx}`);
    catCell.value = `▸  ${cat.toUpperCase()}`;
    catCell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: RPS.navy } };
    catCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    catCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: RPS.ice } };
    catCell.border = {
      top: { style: 'thin', color: { argb: RPS.cyan } },
      bottom: { style: 'thin', color: { argb: RPS.cyan } },
    };
    ws.getRow(rIdx).height = 20;
    rIdx++;

    let sPrev = 0, sReal = 0, s1 = 0, s2 = 0, s3 = 0;
    let zebra = false;
    for (const b of lista) {
      const isP = b.conta === '605';
      const prev = isP ? totalPessoal : b.previsto2024;
      const real = isP ? totalPessoal : b.realizadoAtual;
      const c1 = isP ? totalPessoal : b.cenario1;
      const c2 = isP ? totalPessoal : b.cenario2;
      const c3 = isP ? totalPessoal : b.cenario3;
      sPrev += prev; sReal += real; s1 += c1; s2 += c2; s3 += c3;

      const row = ws.getRow(rIdx);
      row.values = [b.conta, b.descricao, b.tipo, prev, real, c1, c2, c3];
      row.height = 18;

      const bgFill = zebra
        ? { type: 'pattern' as const, pattern: 'solid' as const, fgColor: { argb: RPS.slateMuted } }
        : { type: 'pattern' as const, pattern: 'solid' as const, fgColor: { argb: RPS.white } };

      for (let i = 1; i <= 8; i++) {
        const c = row.getCell(i);
        c.fill = bgFill;
        c.font = { name: 'Calibri', size: 10, color: { argb: RPS.text } };
        c.border = {
          bottom: { style: 'hair', color: { argb: RPS.slate } },
        };
        if (i === 1) c.alignment = { vertical: 'middle', horizontal: 'center' };
        else if (i === 2) c.alignment = { vertical: 'middle', horizontal: 'left', indent: 1, wrapText: true };
        else if (i === 3) {
          c.alignment = { vertical: 'middle', horizontal: 'center' };
          c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: TIPO_FILL[b.tipo] || RPS.navy } };
          c.font = { name: 'Calibri', size: 9, bold: true, color: { argb: RPS.white } };
        } else {
          c.alignment = { vertical: 'middle', horizontal: 'right', indent: 1 };
          c.numFmt = moneyFmt;
          if (isP) c.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF7C3AED' } };
        }
      }
      zebra = !zebra;
      rIdx++;
    }

    // Subtotal da categoria
    const sub = ws.getRow(rIdx);
    sub.values = ['', `Subtotal ${cat}`, '', sPrev, sReal, s1, s2, s3];
    sub.height = 20;
    for (let i = 1; i <= 8; i++) {
      const c = sub.getCell(i);
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: RPS.ice } };
      c.font = { name: 'Calibri', size: 10, bold: true, color: { argb: RPS.navy } };
      c.border = {
        top: { style: 'thin', color: { argb: RPS.cyan } },
        bottom: { style: 'medium', color: { argb: RPS.cyan } },
      };
      if (i >= 4) {
        c.alignment = { vertical: 'middle', horizontal: 'right', indent: 1 };
        c.numFmt = moneyFmt;
      } else if (i === 2) {
        c.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
      }
    }
    rIdx++;

    // Linha em branco entre categorias
    ws.getRow(rIdx).height = 6;
    rIdx++;

    totPrev += sPrev; totReal += sReal; tot1 += s1; tot2 += s2; tot3 += s3;
  }

  // ===== Total Geral =====
  const totalRow = ws.getRow(rIdx);
  totalRow.values = ['', 'TOTAL GERAL', '', totPrev, totReal, tot1, tot2, tot3];
  totalRow.height = 28;
  for (let i = 1; i <= 8; i++) {
    const c = totalRow.getCell(i);
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: RPS.navyAlt } };
    c.font = { name: 'Calibri', size: 12, bold: true, color: { argb: RPS.white } };
    c.border = {
      top: { style: 'medium', color: { argb: RPS.cyan } },
      bottom: { style: 'medium', color: { argb: RPS.cyan } },
    };
    if (i >= 4) {
      c.alignment = { vertical: 'middle', horizontal: 'right', indent: 1 };
      c.numFmt = moneyFmt;
    } else if (i === 2) {
      c.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    }
  }
  rIdx += 2;

  // Rodapé
  ws.mergeCells(`A${rIdx}:H${rIdx}`);
  const foot = ws.getCell(`A${rIdx}`);
  foot.value = 'Documento gerado pelo RPS Budget System · Valores mensais em BRL · Cenários 1, 2 e 3 representam diferentes níveis de ocupação/operação propostos.';
  foot.font = { name: 'Calibri', size: 9, italic: true, color: { argb: 'FF64748B' } };
  foot.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };

  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nomeArquivo;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
