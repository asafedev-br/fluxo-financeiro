import { describe, expect, it } from "vitest";
import { importTransactions, mergeTransactions, parseDate } from "../src/transactions.js";

describe("parseDate", () => {
  it.each([
    ["2026-12-21", "2026-12-21"],
    ["21/12/2026", "2026-12-21"],
    ["1/2/26", "2026-02-01"],
    ["21-12-2026", "2026-12-21"],
    ["2026-12-21T10:00:00", "2026-12-21"],
  ])("%s", (input, expected) => expect(parseDate(input)).toBe(expected));

  it("recusa datas impossíveis", () => {
    expect(parseDate("31/02/2026")).toBeNull();
    expect(parseDate("abc")).toBeNull();
    expect(parseDate(undefined)).toBeNull();
  });
});

describe("importTransactions", () => {
  it("lê coluna única de valor", () => {
    const { transactions, errors } = importTransactions("Data;Descrição;Valor\n05/12/2026;Salário;5.800,00\n10/12/2026;Aluguel;-1.450,00");
    expect(errors).toEqual([]);
    expect(transactions.map((t) => t.cents)).toEqual([580000, -145000]);
    expect(transactions[0]).toMatchObject({ date: "2026-12-05", description: "Salário" });
  });

  it("lê crédito e débito separados", () => {
    const csv = "Data,Histórico,Crédito,Débito\n2026-12-01,Pix recebido,100.00,\n2026-12-02,Mercado,,45.50";
    const { transactions } = importTransactions(csv);
    expect(transactions.map((t) => t.cents)).toEqual([10000, -4550]);
  });

  it("separa linhas ruins sem derrubar o resto", () => {
    const csv = "Data;Descrição;Valor\n99/99/2026;Erro;10,00\n05/12/2026;Ok;abc\n06/12/2026;Bom;1,00";
    const { transactions, errors } = importTransactions(csv);
    expect(transactions).toHaveLength(1);
    expect(errors.map((e) => e.line)).toEqual([2, 3]);
  });

  it("avisa quando faltam colunas ou o arquivo é vazio", () => {
    expect(importTransactions("Foo;Bar\n1;2").errors[0].reason).toMatch(/colunas/);
    expect(importTransactions("").errors[0].reason).toMatch(/vazio/);
  });
});

describe("mergeTransactions", () => {
  const t = (date, cents, description) => ({ id: `${date}|${cents}|${description}`, date, cents, description });

  it("não duplica ao importar o mesmo arquivo duas vezes", () => {
    const first = mergeTransactions([], [t("2026-12-01", -500, "Café")]);
    const second = mergeTransactions(first, [t("2026-12-01", -500, "Café")]);
    expect(second).toHaveLength(1);
  });

  it("mantém duas compras idênticas no mesmo dia", () => {
    const list = mergeTransactions([], [t("2026-12-01", -500, "Café"), t("2026-12-01", -500, "Café")]);
    expect(list).toHaveLength(2);
    expect(new Set(list.map((x) => x.id)).size).toBe(2);
    expect(mergeTransactions(list, [t("2026-12-01", -500, "Café"), t("2026-12-01", -500, "Café")])).toHaveLength(2);
  });

  it("ordena do mais novo para o mais antigo", () => {
    const list = mergeTransactions([], [t("2026-01-01", 1, "a"), t("2026-03-01", 1, "b"), t("2026-02-01", 1, "c")]);
    expect(list.map((x) => x.date)).toEqual(["2026-03-01", "2026-02-01", "2026-01-01"]);
  });
});
