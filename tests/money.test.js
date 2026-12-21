import { describe, expect, it } from "vitest";
import { formatCents, parseAmountToCents } from "../src/money.js";

describe("parseAmountToCents", () => {
  it.each([
    ["1.234,56", 123456],
    ["1,234.56", 123456],
    ["R$ 12,30", 1230],
    ["-12,30", -1230],
    ["12,30-", -1230],
    ["(45,00)", -4500],
    ["+10", 1000],
    ["12.5", 1250],
    ["1.234", 123400],
    ["1.234.567", 123456700],
    ["0,5", 50],
    ["1234", 123400],
    ["R$ -1.000,00", -100000],
  ])("%s -> %i", (input, expected) => {
    expect(parseAmountToCents(input)).toBe(expected);
  });

  it.each([[""], ["   "], [null], [undefined], ["abc"], ["--"], ["R$"]])("recusa %j", (input) => {
    expect(parseAmountToCents(input)).toBeNull();
  });
});

describe("formatCents", () => {
  it("formata em reais", () => {
    expect(formatCents(123456)).toBe("R$ 1.234,56");
    expect(formatCents(-1230)).toBe("-R$ 12,30");
    expect(formatCents(0)).toBe("R$ 0,00");
  });
});
