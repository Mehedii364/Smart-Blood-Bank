/* =========================================================================
   Chart.js helpers with theme-aware colours. Charts are created lazily after
   the Chart.js global is available and destroyed/recreated on re-render.
   ========================================================================= */

const instances = new Map();

function css(varName) {
  return getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
}
function ink(alpha = 1) { return `rgb(${css("--ink")} / ${alpha})`; }
function line() { return `rgb(${css("--line")})`; }

export function ready() { return typeof Chart !== "undefined"; }

function base() {
  if (!ready()) return;
  Chart.defaults.color = ink(0.75);
  Chart.defaults.borderColor = line();
  Chart.defaults.font.family = '"Plus Jakarta Sans", sans-serif';
}

function make(id, config) {
  if (!ready()) return null;
  base();
  const canvas = document.getElementById(id);
  if (!canvas) return null;
  if (instances.has(id)) { instances.get(id).destroy(); }
  const chart = new Chart(canvas, config);
  instances.set(id, chart);
  return chart;
}

const ROSE = "#e11d48", VIOLET = "#7c3aed", EMERALD = "#10b981", SKY = "#0ea5e9", AMBER = "#f59e0b";

export function lineChart(id, labels, data, label = "Donations") {
  return make(id, {
    type: "line",
    data: { labels, datasets: [{ label, data, borderColor: ROSE, backgroundColor: "rgba(225,29,72,.12)", fill: true, tension: 0.4, pointRadius: 3, pointBackgroundColor: ROSE }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, grid: { color: line() } }, x: { grid: { display: false } } } },
  });
}

export function barChart(id, labels, data, label = "Requests") {
  return make(id, {
    type: "bar",
    data: { labels, datasets: [{ label, data, backgroundColor: labels.map((_, i) => [ROSE, VIOLET, EMERALD, SKY, AMBER][i % 5]), borderRadius: 8, maxBarThickness: 40 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, grid: { color: line() } }, x: { grid: { display: false } } } },
  });
}

export function doughnutChart(id, labels, data) {
  return make(id, {
    type: "doughnut",
    data: { labels, datasets: [{ data, backgroundColor: ["#e11d48", "#be123c", "#0ea5e9", "#0369a1", "#7c3aed", "#6d28d9", "#10b981", "#047857"], borderWidth: 0 }] },
    options: { responsive: true, maintainAspectRatio: false, cutout: "62%", plugins: { legend: { position: "bottom", labels: { boxWidth: 12, padding: 14 } } } },
  });
}

export function destroyAll() { instances.forEach((c) => c.destroy()); instances.clear(); }
