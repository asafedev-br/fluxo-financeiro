/** "2026-12-21" -> "2026-12" */
export const monthKey = (date) => date.slice(0, 7);

/** Totais por mês, do mais antigo para o mais novo. `balance` é entrada menos saída. */
export function monthlyTotals(transactions) {
  const map = new Map();
  for (const t of transactions) {
    const key = monthKey(t.date);
    const m = map.get(key) ?? { month: key, income: 0, expense: 0, balance: 0 };
    if (t.cents >= 0) m.income += t.cents;
    else m.expense += -t.cents;
    m.balance = m.income - m.expense;
    map.set(key, m);
  }
  return [...map.values()].sort((a, b) => (a.month < b.month ? -1 : 1));
}

/** Gastos por categoria no mês (ou em tudo, se month for null), do maior para o menor. */
export function expensesByCategory(transactions, month = null) {
  const map = new Map();
  for (const t of transactions) {
    if (t.cents >= 0) continue;
    if (month && monthKey(t.date) !== month) continue;
    map.set(t.category, (map.get(t.category) ?? 0) - t.cents);
  }
  return [...map.entries()].map(([category, cents]) => ({ category, cents })).sort((a, b) => b.cents - a.cents);
}

/** Média de gasto mensal dos últimos N meses com dados (padrão 3). */
export function averageMonthlyExpense(transactions, months = 3) {
  const totals = monthlyTotals(transactions).slice(-months);
  if (!totals.length) return 0;
  return Math.round(totals.reduce((s, m) => s + m.expense, 0) / totals.length);
}

/** Maiores gastos individuais. */
export function topExpenses(transactions, limit = 5) {
  return transactions
    .filter((t) => t.cents < 0)
    .sort((a, b) => a.cents - b.cents)
    .slice(0, limit);
}
