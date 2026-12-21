/** Regras padrão. A primeira que casar vence. Palavras sem acento, em minúsculas. */
export const DEFAULT_RULES = [
  { category: "Moradia", words: ["aluguel", "condominio", "energisa", "cagepa", "enel", "internet", "claro", "vivo fibra"] },
  { category: "Mercado", words: ["mercado", "supermercado", "atacadao", "assai", "carrefour", "mercadinho", "padaria", "hortifruti"] },
  { category: "Transporte", words: ["uber", "99app", "99 pop", "posto", "combustivel", "estacionamento", "onibus"] },
  { category: "Alimentação", words: ["ifood", "restaurante", "lanchonete", "pizzaria", "hamburguer", "cafeteria", "rappi"] },
  { category: "Saúde", words: ["farmacia", "drogaria", "consulta", "clinica", "laboratorio", "plano de saude"] },
  { category: "Lazer", words: ["netflix", "spotify", "cinema", "steam", "youtube", "disney", "ingresso"] },
  { category: "Educação", words: ["curso", "udemy", "faculdade", "escola", "livraria", "alura"] },
  { category: "Renda", words: ["salario", "pix recebido", "pagamento recebido", "freelance", "rendimento"] },
];

export const FALLBACK_CATEGORY = "Outros";

/** Tira acentos e caixa para comparar. */
export function normalizeText(s) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function categorize(description, cents, rules = DEFAULT_RULES) {
  const text = normalizeText(description);
  for (const rule of rules) {
    if (rule.words.some((w) => text.includes(normalizeText(w)))) return rule.category;
  }
  return cents > 0 ? "Renda" : FALLBACK_CATEGORY;
}
