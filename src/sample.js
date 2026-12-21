/** Gerador determinístico de dados fictícios para a demonstração. */
function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ITEMS = [
  ["Supermercado Bom Preço", -18000, -42000],
  ["Padaria Pão Quente", -1500, -4500],
  ["Uber viagem", -1200, -3800],
  ["Posto Ipiranga combustivel", -10000, -22000],
  ["iFood pedido", -3000, -9000],
  ["Farmácia Pague Menos", -2500, -12000],
  ["Netflix", -3990, -3990],
  ["Spotify", -2190, -2190],
  ["Curso Udemy", -2790, -9990],
  ["Cinema ingresso", -3000, -7000],
];

export function generateSampleCsv(year = 2026, months = 6, seed = 7) {
  const rand = mulberry32(seed);
  const lines = ["Data;Descrição;Valor"];
  for (let m = 1; m <= months; m++) {
    const mm = String(m).padStart(2, "0");
    lines.push(`05/${mm}/${year};Salário empresa;5.800,00`);
    if (m % 2 === 0) lines.push(`18/${mm}/${year};Freelance site;1.200,00`);
    lines.push(`10/${mm}/${year};Aluguel;-1.450,00`);
    lines.push(`12/${mm}/${year};Energisa;-${(120 + Math.floor(rand() * 90)).toString()},00`);
    lines.push(`14/${mm}/${year};Internet Claro;-119,90`);
    const n = 14 + Math.floor(rand() * 6);
    for (let i = 0; i < n; i++) {
      const [name, lo, hi] = ITEMS[Math.floor(rand() * ITEMS.length)];
      const cents = Math.round((lo + rand() * (hi - lo)) / 10) * 10;
      const day = String(1 + Math.floor(rand() * 28)).padStart(2, "0");
      lines.push(`${day}/${mm}/${year};${name};${(cents / 100).toFixed(2).replace(".", ",")}`);
    }
  }
  return lines.join("\n");
}
