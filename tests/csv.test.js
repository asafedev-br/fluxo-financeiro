import { describe, expect, it } from "vitest";
import { detectDelimiter, parseCsv } from "../src/csv.js";

describe("csv", () => {
  it("detecta o separador", () => {
    expect(detectDelimiter("a;b;c\n1;2;3")).toBe(";");
    expect(detectDelimiter("a,b,c")).toBe(",");
    expect(detectDelimiter("a\tb\tc")).toBe("\t");
    expect(detectDelimiter("")).toBe(",");
  });

  it("lê campos simples e ignora BOM e linhas vazias", () => {
    expect(parseCsv("\uFEFFa;b\n1;2\n\n3;4\n")).toEqual([["a", "b"], ["1", "2"], ["3", "4"]]);
  });

  it("lê aspas, vírgula dentro de campo, aspas escapadas e quebra de linha", () => {
    const text = 'nome,nota\n"Silva, Ana","disse ""oi"""\n"linha\nquebrada",x';
    expect(parseCsv(text)).toEqual([["nome", "nota"], ["Silva, Ana", 'disse "oi"'], ["linha\nquebrada", "x"]]);
  });

  it("entende CRLF", () => {
    expect(parseCsv("a,b\r\n1,2\r\n")).toEqual([["a", "b"], ["1", "2"]]);
  });
});
