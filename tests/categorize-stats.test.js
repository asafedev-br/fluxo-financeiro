import { describe, expect, it } from "vitest";
import { categorize, normalizeText } from "../src/categorize.js";
import { averageMonthlyExpense, expensesByCategory, monthlyTotals, topExpenses } from "../src/stats.js";
import { generateSampleCsv } from "../src/sample.js";
import { importTransactions } from "../src/transactions.js";
import { clearTransactions, loadTransactions, saveTransactions } from "../src/store.js";

describe("categorize", () => {
  it("ignora acentos e caixa", () => {
    expect(normalizeText("FARMÁCIA")).toBe("farmacia");
    expect(categorize("Farmácia Pague Menos", -1000)).toBe("Saúde");
    expect(categorize("UBER *TRIP", -1000)).toBe("Transporte");
  });
  it("usa Renda para entradas desconhecidas e Outros para saídas", () => {
    expect(categorize("Transferência qualquer", 5000)).toBe("Renda");
    expect(categorize("Transferência qualquer", -5000)).toBe("Outros");
  });
  it("aceita regras próprias", () => {
    expect(categorize("pet shop", -1, [{ category: "Pets", words: ["pet"] }])).toBe("Pets");
  });
});

const sample = [
  { date: "2026-01-05", cents: 500000, category: "Renda", description: "Salário" },
  { date: "2026-01-10", cents: -145000, category: "Moradia", description: "Aluguel" },
  { date: "2026-01-12", cents: -30000, category: "Mercado", description: "Mercado" },
  { date: "2026-02-10", cents: -145000, category: "Moradia", description: "Aluguel" },
  { date: "2026-02-15", cents: -10000, category: "Lazer", description: "Cinema" },
];

describe("stats", () => {
  it("totaliza por mês em ordem", () => {
    const t = monthlyTotals(sample);
    expect(t.map((m) => m.month)).toEqual(["2026-01", "2026-02"]);
    expect(t[0]).toEqual({ month: "2026-01", income: 500000, expense: 175000, balance: 325000 });
    expect(t[1].balance).toBe(-155000);
  });
  it("agrupa gastos por categoria, com e sem filtro de mês", () => {
    expect(expensesByCategory(sample)[0]).toEqual({ category: "Moradia", cents: 290000 });
    expect(expensesByCategory(sample, "2026-02").map((x) => x.category)).toEqual(["Moradia", "Lazer"]);
  });
  it("calcula média e maiores gastos", () => {
    expect(averageMonthlyExpense(sample, 2)).toBe(165000);
    expect(averageMonthlyExpense([], 3)).toBe(0);
    expect(topExpenses(sample, 1)[0].cents).toBe(-145000);
  });
});

describe("dados de exemplo", () => {
  it("são determinísticos e importam sem erro", () => {
    expect(generateSampleCsv()).toBe(generateSampleCsv());
    const { transactions, errors } = importTransactions(generateSampleCsv());
    expect(errors).toEqual([]);
    expect(transactions.length).toBeGreaterThan(100);
  });
});

describe("store", () => {
  const fake = () => {
    const m = new Map();
    return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
  };
  it("salva, carrega e limpa", () => {
    const s = fake();
    saveTransactions([{ a: 1 }], s);
    expect(loadTransactions(s)).toEqual([{ a: 1 }]);
    clearTransactions(s);
    expect(loadTransactions(s)).toEqual([]);
  });
  it("sobrevive a conteúdo corrompido", () => {
    const s = fake();
    s.setItem("fluxo-financeiro:v1", "{nao e json");
    expect(loadTransactions(s)).toEqual([]);
    s.setItem("fluxo-financeiro:v1", '{"a":1}');
    expect(loadTransactions(s)).toEqual([]);
  });
});
