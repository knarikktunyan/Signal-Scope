import Plotly from "plotly.js-dist-min";
import { parseCsvText } from "./validation.ts";
import { calculateStatistics } from "./calculations.ts";
import { addFiles, clearFiles, loadSamples, removeFile } from "./fileHandler.js";
import { drawGraph, exportGraph } from "./graph.js";
import { renderSignals, renderStatistics } from "./signalManager.js";
import { initializeTheme, toggleTheme } from "./theme.js";
import "./styles.css";

const app = document.querySelector("#app");
app.innerHTML = `
  <header class="topbar">
    <a class="brand" href="#" aria-label="SignalScope home"><span class="brand-mark"><i></i><i></i><i></i><i></i></span><span>Signal<span class="brand-light">Scope</span></span></a>
    <div class="top-actions"><span class="local-badge"><span class="status-dot"></span>Local workspace</span><button class="button button-secondary" id="sample-button"><span class="button-icon">↧</span> Load sample data</button><button class="icon-button theme-button" id="theme-button" aria-label="Toggle theme"></button></div>
  </header>
  <main class="workspace">
    <aside class="sidebar">
      <section class="sidebar-section upload-section"><div class="section-heading"><span class="eyebrow">WORKSPACE</span><span class="file-count" id="file-count">0 files</span></div>
        <label class="dropzone" id="dropzone" for="file-input"><span class="upload-symbol">↑</span><strong>Drop CSV files here</strong><span>or <span class="browse-link">browse files</span></span><small>CSV format · Multiple files supported</small><input id="file-input" type="file" accept=".csv,text/csv" multiple></label>
        <div class="file-list" id="file-list"></div>
        <button class="text-button clear-button" id="clear-button" disabled>Clear all data</button>
      </section>
      <section class="sidebar-section signals-section"><div class="section-heading"><span class="eyebrow">SIGNALS</span><span class="signal-count" id="signal-count">0</span></div><div id="signal-list" class="signal-list"><div class="sidebar-empty">Load a CSV file to see its signals.</div></div></section>
      <div class="sidebar-footer"><span class="privacy-icon">◈</span><span>Files stay on your device</span></div>
    </aside>
    <section class="content">
      <div class="page-heading"><div><div class="breadcrumb">ANALYSIS <span>/</span> WAVEFORMS</div><h1>Signal analysis</h1><p>Visualize and compare electrical signals</p></div><div class="header-meta"><span class="live-indicator"></span><span id="data-status">No data loaded</span></div></div>
      <section class="panel graph-panel"><div class="panel-heading"><div><h2>Waveform viewer</h2><p id="graph-subtitle">Load signals to begin your analysis</p></div><div class="graph-actions"><label class="view-select-label" for="view-mode">View</label><select id="view-mode" aria-label="Comparison mode"><option value="together">Overlay</option><option value="separate">Separate</option></select><button class="button button-secondary export-button" id="export-button" disabled><span class="export-icon">↓</span> Export PNG</button></div></div>
        <div class="graph-wrap"><div id="graph" role="img" aria-label="Interactive signal waveform graph"></div><div id="graph-empty" class="graph-empty"><div class="empty-visual"><span class="empty-axis empty-axis-x"></span><span class="empty-axis empty-axis-y"></span><svg viewBox="0 0 180 74" aria-hidden="true"><path d="M2 49 C16 49 16 19 30 19 S44 49 58 49 S72 19 86 19 S100 49 114 49 S128 19 142 19 S156 49 178 49"/></svg></div><strong>Your workspace is ready</strong><span>Upload a CSV or load sample data to explore your signals.</span><button class="button button-primary empty-load" id="empty-sample-button">Load sample data</button></div></div>
        <div class="graph-foot"><span><span class="foot-dot"></span> Interactive plot</span><span>Scroll to zoom · Drag to pan</span></div>
      </section>
      <section class="panel stats-panel"><div class="panel-heading stats-heading"><div><h2>Signal statistics</h2><p>Calculated from the selected signal samples</p></div><span class="unit-note">SI values · full precision</span></div><div class="table-wrap"><table><thead><tr><th>Signal</th><th>Min</th><th>Max</th><th>Average</th><th>RMS</th><th>Peak-to-peak</th><th>Samples</th></tr></thead><tbody id="stats-body"><tr class="stats-empty"><td colspan="7">Statistics will appear when signals are loaded.</td></tr></tbody></table></div></section>
      <footer class="content-footer"><span>SignalScope <span class="footer-separator">·</span> Browser-based signal analysis</span><span>All processing happens locally</span></footer>
    </section>
  </main>
  <div class="toast-region" id="toast-region" aria-live="polite"></div>`;

const state = { files: [], visible: new Set(), colors: new Map(), mode: "together" };
const palette = ["#38bdf8", "#a78bfa", "#34d399", "#fb923c", "#f472b6", "#facc15", "#60a5fa", "#2dd4bf"];
const colorFor = (key) => {
  if (!state.colors.has(key)) state.colors.set(key, palette[state.colors.size % palette.length]);
  return state.colors.get(key);
};
const selectedSignals = () => state.files.flatMap((file) => file.headers.map((name) => ({ key: `${file.id}::${name}`, name, fileName: file.name, time: file.time, values: file.signals[name] })).filter((signal) => state.visible.has(signal.key)));

function update() {
  renderSignals(state, document.querySelector("#signal-list"), document.querySelector("#signal-count"), colorFor, () => update());
  renderStatistics(selectedSignals(), document.querySelector("#stats-body"), calculateStatistics);
  drawGraph(Plotly, selectedSignals().map((signal) => ({ ...signal, color: colorFor(signal.key) })), state.mode, document.querySelector("#graph"), document.querySelector("#graph-empty"));
  const hasFiles = state.files.length > 0;
  document.querySelector("#graph-subtitle").textContent = hasFiles ? `${selectedSignals().length} of ${state.files.reduce((total, file) => total + file.headers.length, 0)} signals visible` : "Load signals to begin your analysis";
  document.querySelector("#file-count").textContent = `${state.files.length} ${state.files.length === 1 ? "file" : "files"}`;
  document.querySelector("#data-status").textContent = hasFiles ? `${state.files.length} ${state.files.length === 1 ? "file" : "files"} · ${selectedSignals().length} signals selected` : "No data loaded";
  document.querySelector("#export-button").disabled = selectedSignals().length === 0;
  document.querySelector("#clear-button").disabled = !hasFiles;
  document.querySelector("#file-list").innerHTML = state.files.map((file) => `<div class="file-row"><span class="file-type">CSV</span><span class="file-name" title="${escapeHtml(file.name)}">${escapeHtml(file.name)}</span><button class="remove-file" data-file="${file.id}" aria-label="Remove ${escapeHtml(file.name)}">×</button></div>`).join("");
  document.querySelectorAll(".remove-file").forEach((button) => button.addEventListener("click", () => { state.files = removeFile(state.files, button.dataset.file); state.files.forEach((file) => file.headers.forEach((name) => state.visible.add(`${file.id}::${name}`))); update(); }));
}

function escapeHtml(value) { return value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character])); }
function notify(message, kind = "error") {
  const toast = document.createElement("div");
  toast.className = `toast toast-${kind}`;
  toast.textContent = message;
  document.querySelector("#toast-region").append(toast);
  window.setTimeout(() => toast.remove(), 4200);
}
async function importFiles(fileList) {
  const result = await addFiles(fileList, parseCsvText, state.files);
  state.files = result.files;
  result.added.forEach((file) => file.headers.forEach((name) => state.visible.add(`${file.id}::${name}`)));
  result.errors.forEach((message) => notify(message));
  update();
}
async function sampleData() {
  try {
    const result = await loadSamples(parseCsvText, state.files);
    state.files = result.files;
    result.added.forEach((file) => file.headers.forEach((name) => state.visible.add(`${file.id}::${name}`)));
    result.errors.forEach((message) => notify(message));
    update();
  } catch (error) {
    notify(error.message);
  }
}

document.querySelector("#file-input").addEventListener("change", (event) => { importFiles(event.target.files); event.target.value = ""; });
const dropzone = document.querySelector("#dropzone");
dropzone.addEventListener("dragover", (event) => { event.preventDefault(); dropzone.classList.add("is-dragging"); });
dropzone.addEventListener("dragleave", () => dropzone.classList.remove("is-dragging"));
dropzone.addEventListener("drop", (event) => { event.preventDefault(); dropzone.classList.remove("is-dragging"); importFiles(event.dataTransfer.files); });
document.querySelector("#sample-button").addEventListener("click", sampleData);
document.querySelector("#empty-sample-button").addEventListener("click", sampleData);
document.querySelector("#clear-button").addEventListener("click", () => { state.files = clearFiles(); state.visible.clear(); state.colors.clear(); update(); });
document.querySelector("#view-mode").addEventListener("change", (event) => { state.mode = event.target.value; update(); });
document.querySelector("#export-button").addEventListener("click", () => exportGraph(Plotly, document.querySelector("#graph"), notify));
document.querySelector("#theme-button").addEventListener("click", () => { toggleTheme(); update(); });
initializeTheme();
update();
