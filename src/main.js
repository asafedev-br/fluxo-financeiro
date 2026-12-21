import { importTransactions, mergeTransactions } from "./transactions.js";
import { categorize } from "./categorize.js";
import { monthlyTotals, expensesByCategory, averageMonthlyExpense, topExpenses, monthKey } from "./stats.js";
import { formatCents } from "./money.js";
import { loadTransactions, saveTransactions, clearTransactions } from "./store.js";
import { drawMonthlyBars, drawDonut } from "./chart.js";
import { generateSampleCsv } from "./sample.js";

const $ = (s) => document.querySelector(s);
const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const monthLabel = (key) => `${MONTHS[+key.slice(5) - 1]}/${key.slice(2, 4)}`;

let transactions = loadTransactions();
let selectedMonth = null;
let query = "";

function ingest(csvText) {
  const { transactions: parsed, errors } = importTransactions(csvText);
  const withCategory = parsed.map((t) => ({ ...t, category: categorize(t.description, t.cents) }));
  transactions = mergeTransactions(transactions, withCategory);
  saveTransactions(transactions);
  const msg = $("#msg");
  msg.hidden = false;
  msg.className = errors.length ? "msg aviso" : "msg ok";
  msg.textContent = errors.length
    ? `${parsed.length} lançamentos lidos, ${errors.length} linhas ignoradas. Primeira: linha ${errors[0].line}, ${errors[0].reason}`
    : `${parsed.length} lançamentos importados.`;
  selectedMonth = null;
  render();
}

function render() {
  const empty = transactions.length === 0;
  $("#vazio").hidden = !empty;
  $("#painel").hidden = empty;
  if (empty) return;

  const totals = monthlyTotals(transactions);
  const month = selectedMonth ?? totals[totals.length - 1].month;
  const current = totals.find((m) => m.month === month);

  $("#mes-rotulo").textContent = monthLabel(month);
  $("#k-entrada").textContent = formatCents(current.income);
  $("#k-saida").textContent = formatCents(current.expense);
  const saldo = $("#k-saldo");
  saldo.textContent = formatCents(current.balance);
  saldo.dataset.sinal = current.balance >= 0 ? "pos" : "neg";
  $("#k-media").textContent = formatCents(averageMonthlyExpense(transactions, 3));

  const select = $("#mes");
  select.innerHTML = totals
    .slice()
    .reverse()
    .map((m) => `<option value="${m.month}" ${m.month === month ? "selected" : ""}>${monthLabel(m.month)}</option>`)
    .join("");

  drawMonthlyBars($("#barras"), totals, monthLabel);
  const slices = expensesByCategory(transactions, month);
  const colors = drawDonut($("#rosca"), slices);
  const total = slices.reduce((s, x) => s + x.cents, 0);
  $("#legenda").innerHTML = slices.length
    ? slices
        .map(
          (s) =>
            `<li><i style="background:${colors.get(s.category)}"></i><span>${escapeHtml(s.category)}</span><b>${formatCents(s.cents)}</b><em>${Math.round((s.cents / total) * 100)}%</em></li>`,
        )
        .join("")
    : "<li class='sem'>Sem gastos neste mês.</li>";

  $("#maiores").innerHTML = topExpenses(transactions.filter((t) => monthKey(t.date) === month), 5)
    .map((t) => `<li><span>${escapeHtml(t.description)}</span><b>${formatCents(t.cents)}</b></li>`)
    .join("");

  const q = query.trim().toLowerCase();
  const rows = transactions.filter(
    (t) => monthKey(t.date) === month && (!q || t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)),
  );
  $("#tabela").innerHTML = rows
    .map(
      (t) =>
        `<tr><td>${t.date.slice(8)}/${t.date.slice(5, 7)}</td><td>${escapeHtml(t.description)}</td><td><span class="tag">${escapeHtml(t.category)}</span></td><td class="num ${t.cents >= 0 ? "pos" : "neg"}">${formatCents(t.cents)}</td></tr>`,
    )
    .join("");
  $("#contagem").textContent = `${rows.length} lançamento${rows.length === 1 ? "" : "s"}`;
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

$("#arquivo").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  ingest(await file.text());
  e.target.value = "";
});
for (const b of document.querySelectorAll("[data-demo]")) b.addEventListener("click", () => ingest(generateSampleCsv()));
$("#limpar").addEventListener("click", () => {
  if (!confirm("Apagar todos os lançamentos deste navegador?")) return;
  clearTransactions();
  transactions = [];
  $("#msg").hidden = true;
  render();
});
$("#mes").addEventListener("change", (e) => {
  selectedMonth = e.target.value;
  render();
});
$("#busca").addEventListener("input", (e) => {
  query = e.target.value;
  render();
});

const drop = document.body;
drop.addEventListener("dragover", (e) => e.preventDefault());
drop.addEventListener("drop", async (e) => {
  e.preventDefault();
  const file = e.dataTransfer?.files?.[0];
  if (file) ingest(await file.text());
});
let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(render, 120);
});

if (new URLSearchParams(location.search).has('demo') && transactions.length === 0) ingest(generateSampleCsv());
else render();
