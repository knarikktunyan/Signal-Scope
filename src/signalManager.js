export function renderSignals(state, container, countElement, colorFor, onChange) {
  const signals = state.files.flatMap((file) => file.headers.map((name) => ({ key: `${file.id}::${name}`, name, fileName: file.name })));
  countElement.textContent = String(signals.length);
  if (!signals.length) {
    container.innerHTML = '<div class="sidebar-empty">Load a CSV file to see its signals.</div>';
    return;
  }
  const grouped = state.files.map((file) => `<div class="signal-file-group"><div class="signal-file-label" title="${escapeHtml(file.name)}">${escapeHtml(file.name)}</div>${file.headers.map((name) => {
    const key = `${file.id}::${name}`;
    const checked = state.visible.has(key) ? "checked" : "";
    return `<div class="signal-row"><label class="signal-label"><input type="checkbox" data-signal="${escapeHtml(key)}" ${checked}><span class="signal-swatch" style="--signal-color:${colorFor(key)}"></span><span class="signal-name" title="${escapeHtml(name)}">${escapeHtml(name)}</span></label><input class="color-picker" type="color" value="${colorFor(key)}" data-color="${escapeHtml(key)}" aria-label="Color for ${escapeHtml(name)}"></div>`;
  }).join("")}</div>`).join("");
  container.innerHTML = grouped;
  container.querySelectorAll("[data-signal]").forEach((input) => input.addEventListener("change", () => { input.checked ? state.visible.add(input.dataset.signal) : state.visible.delete(input.dataset.signal); onChange(); }));
  container.querySelectorAll("[data-color]").forEach((input) => input.addEventListener("input", () => { state.colors.set(input.dataset.color, input.value); onChange(); }));
}

export function renderStatistics(signals, body, calculateStatistics) {
  if (!signals.length) {
    body.innerHTML = '<tr class="stats-empty"><td colspan="7">Statistics will appear when signals are loaded.</td></tr>';
    return;
  }
  body.innerHTML = signals.map((signal) => {
    const stats = calculateStatistics({ time: signal.time, values: signal.values });
    return `<tr><td><span class="table-swatch" style="--signal-color:${signal.color}"></span><span class="table-name" title="${escapeHtml(signal.name)}">${escapeHtml(signal.name)}</span><span class="table-file">${escapeHtml(signal.fileName)}</span></td><td>${format(stats.minimum)}</td><td>${format(stats.maximum)}</td><td>${format(stats.average)}</td><td>${format(stats.rms)}</td><td>${format(stats.peakToPeak)}</td><td>${stats.samples.toLocaleString()}</td></tr>`;
  }).join("");
}

function format(value) { return Number(value).toPrecision(5).replace(/(?:\.0+|(?:(\.\d*?)0+))$/, "$1"); }
function escapeHtml(value) { return value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character])); }
