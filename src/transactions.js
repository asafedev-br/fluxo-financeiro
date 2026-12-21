import { parseCsv } from "./csv.js";
import { parseAmountToCents } from "./money.js";

const DATE_NAMES = ["data", "date", "dt", "data lançamento", "data lancamento"];
const DESC_NAMES = ["descrição", "descricao", "description", "histórico", "historico", "título", "titulo", "estabelecimento", "memo"];
const AMOUNT_NAMES = ["valor", "amount", "value", "quantia"];
const CREDIT_NAMES = ["crédito", "credito", "entrada", "credit"];
const DEBIT_NAMES = ["débito", "debito", "saída", "saida", "debit"];

const norm = (s) => s.trim().toLowerCase();

function findColumn(header, names) {
  const h = header.map(norm);
  for (const n of names) {
    const i = h.indexOf(n);
    if (i >= 0) return i;
  }
  return h.findIndex((c) => names.some((n) => c.includes(n)));
}

/** Aceita 2026-12-21, 21/12/2026, 21-12-2026 e 21/12/26. Retorna "AAAA-MM-DD" ou null. */
export function parseDate(raw) {
  const s = String(raw ?? "").trim();
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  let y, mo, d;
  if (m) [, y, mo, d] = m;
  else if ((m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})/))) {
    [, d, mo, y] = m;
    if (y.length === 2) y = "20" + y;
  } else return null;
  const dt = new Date(Date.UTC(+y, +mo - 1, +d));
  if (dt.getUTCFullYear() !== +y || dt.getUTCMonth() !== +mo - 1 || dt.getUTCDate() !== +d) return null;
  return `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/**
 * Lê um extrato em CSV e devolve transações normalizadas.
 * Valor positivo é entrada, negativo é saída. Aceita coluna única de valor
 * ou colunas separadas de crédito e débito. Linhas ruins vão para `errors`.
 */
export function importTransactions(csvText) {
  const rows = parseCsv(csvText);
  if (rows.length < 2) return { transactions: [], errors: [{ line: 1, reason: "Arquivo vazio ou sem linhas de dados." }] };

  const header = rows[0];
  const iDate = findColumn(header, DATE_NAMES);
  const iDesc = findColumn(header, DESC_NAMES);
  const iAmount = findColumn(header, AMOUNT_NAMES);
  const iCredit = findColumn(header, CREDIT_NAMES);
  const iDebit = findColumn(header, DEBIT_NAMES);

  const errors = [];
  if (iDate < 0 || iDesc < 0 || (iAmount < 0 && (iCredit < 0 || iDebit < 0))) {
    return {
      transactions: [],
      errors: [{ line: 1, reason: "Não encontrei as colunas de data, descrição e valor no cabeçalho." }],
    };
  }

  const transactions = [];
  rows.slice(1).forEach((row, idx) => {
    const line = idx + 2;
    const date = parseDate(row[iDate]);
    if (!date) return errors.push({ line, reason: `Data inválida: "${row[iDate] ?? ""}"` });

    let cents;
    if (iAmount >= 0) cents = parseAmountToCents(row[iAmount]);
    else {
      const credit = parseAmountToCents(row[iCredit]) ?? 0;
      const debit = parseAmountToCents(row[iDebit]) ?? 0;
      cents = credit - Math.abs(debit);
    }
    if (cents == null) return errors.push({ line, reason: `Valor inválido: "${row[iAmount] ?? ""}"` });

    const description = (row[iDesc] ?? "").trim();
    transactions.push({ id: `${date}|${cents}|${description}`, date, description, cents });
  });
  return { transactions, errors };
}

/** Junta listas sem duplicar. Duas transações idênticas no mesmo dia continuam existindo, com sufixo. */
export function mergeTransactions(existing, incoming) {
  const seen = new Map();
  for (const t of existing) seen.set(baseId(t.id), (seen.get(baseId(t.id)) ?? 0) + 1);
  const result = [...existing];
  const countIncoming = new Map();
  for (const t of incoming) {
    const base = baseId(t.id);
    const n = (countIncoming.get(base) ?? 0) + 1;
    countIncoming.set(base, n);
    if (n <= (seen.get(base) ?? 0)) continue;
    result.push({ ...t, id: n > 1 ? `${base}#${n}` : base });
  }
  return result.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

const baseId = (id) => id.replace(/#\d+$/, "");
