/**
 * Converte texto de valor para centavos inteiros.
 * Entende "1.234,56" (BR), "1,234.56" (US), "R$ -12,30", "(45,00)" e "12.5".
 * Retorna null quando não consegue interpretar.
 */
export function parseAmountToCents(raw) {
  if (raw == null) return null;
  let s = String(raw).trim();
  if (!s) return null;

  let negative = false;
  if (/^\(.*\)$/.test(s)) {
    negative = true;
    s = s.slice(1, -1);
  }
  s = s.replace(/R\$|\s/g, "");
  if (s.startsWith("-")) {
    negative = !negative;
    s = s.slice(1);
  } else if (s.startsWith("+")) {
    s = s.slice(1);
  }
  if (s.endsWith("-")) {
    negative = !negative;
    s = s.slice(0, -1);
  }
  if (!/^[\d.,]+$/.test(s) || !/\d/.test(s)) return null;

  const lastDot = s.lastIndexOf(".");
  const lastComma = s.lastIndexOf(",");
  let decimalSep = null;
  if (lastDot >= 0 && lastComma >= 0) {
    decimalSep = lastDot > lastComma ? "." : ",";
  } else if (lastComma >= 0) {
    decimalSep = digitsAfter(s, lastComma) <= 2 ? "," : null;
  } else if (lastDot >= 0) {
    const many = s.split(".").length > 2;
    decimalSep = !many && digitsAfter(s, lastDot) <= 2 ? "." : null;
  }

  let intPart = s;
  let decPart = "";
  if (decimalSep) {
    const idx = s.lastIndexOf(decimalSep);
    intPart = s.slice(0, idx);
    decPart = s.slice(idx + 1);
  }
  intPart = intPart.replace(/[.,]/g, "");
  const cents = Number(intPart || "0") * 100 + Number(decPart.padEnd(2, "0"));
  if (!Number.isFinite(cents)) return null;
  return negative ? -cents : cents;
}

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function formatCents(cents) {
  return brl.format(cents / 100).replace(/\u00a0/g, " ");
}

function digitsAfter(s, index) {
  return s.length - index - 1;
}
