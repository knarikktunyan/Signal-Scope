function currentTheme() {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export function drawGraph(Plotly, signals, mode, graph, emptyState) {
  if (!signals.length) {
    Plotly.purge(graph);
    graph.style.display = "none";
    emptyState.classList.add("is-visible");
    return;
  }
  graph.style.display = "block";
  emptyState.classList.remove("is-visible");
  const light = currentTheme() === "light";
  const textColor = light ? "#536174" : "#93a2b5";
  const gridColor = light ? "#e3e8ef" : "#283442";
  const background = light ? "#ffffff" : "#151e2a";
  const traces = signals.map((signal) => ({ x: signal.time, y: signal.values, type: "scattergl", mode: "lines", name: `${signal.name} · ${signal.fileName}`, line: { color: signal.color, width: 1.8 }, hovertemplate: "%{x:.6g} s<br>%{y:.6g}<extra>%{fullData.name}</extra>", ...(mode === "separate" ? { xaxis: "x", yaxis: "y" } : {}) }));
  let layout;
  if (mode === "separate") {
    const count = traces.length;
    layout = { showlegend: false, margin: { l: 64, r: 28, t: 18, b: 48 }, paper_bgcolor: background, plot_bgcolor: background, font: { color: textColor, family: "Inter, -apple-system, BlinkMacSystemFont, sans-serif", size: 11 }, height: Math.max(360, count * 190), xaxis: { title: { text: "Time (s)", font: { size: 11 } }, gridcolor: gridColor, zerolinecolor: gridColor, tickfont: { color: textColor, size: 10 }, domain: [0, 1] }, annotations: signals.map((signal, index) => ({ text: signal.name, x: 0, xref: "paper", y: 1 - index / count, yref: "paper", xanchor: "left", yanchor: "bottom", showarrow: false, font: { color: signal.color, size: 11 } })) };
    signals.forEach((_, index) => {
      const axis = index === 0 ? "yaxis" : `yaxis${index + 1}`;
      layout[axis] = { title: { text: index === 0 ? "Amplitude" : "", font: { size: 11 } }, gridcolor: gridColor, zerolinecolor: gridColor, tickfont: { color: textColor, size: 10 }, domain: [1 - (index + 1) / count, 1 - index / count], anchor: "x" };
    });
    traces.forEach((trace, index) => { trace.xaxis = "x"; trace.yaxis = index === 0 ? "y" : `y${index + 1}`; });
  } else {
    layout = { margin: { l: 65, r: 22, t: 16, b: 50 }, paper_bgcolor: background, plot_bgcolor: background, font: { color: textColor, family: "Inter, -apple-system, BlinkMacSystemFont, sans-serif", size: 11 }, xaxis: { title: { text: "Time (s)", font: { size: 11 } }, gridcolor: gridColor, zerolinecolor: gridColor, tickfont: { color: textColor, size: 10 }, automargin: true }, yaxis: { title: { text: "Amplitude", font: { size: 11 } }, gridcolor: gridColor, zerolinecolor: gridColor, tickfont: { color: textColor, size: 10 }, automargin: true }, legend: { orientation: "h", y: 1.12, x: 0, font: { size: 10 }, bgcolor: "rgba(0,0,0,0)" }, hovermode: "x unified" };
  }
  Plotly.react(graph, traces, layout, { responsive: true, displaylogo: false, scrollZoom: true, modeBarButtonsToRemove: ["select2d", "lasso2d"], toImageButtonOptions: { format: "png", filename: "signalscope-waveforms", width: 1400, height: 800, scale: 2 } });
}

export async function exportGraph(Plotly, graph, notify) {
  try {
    await Plotly.downloadImage(graph, { format: "png", filename: "signalscope-waveforms", width: 1400, height: 800, scale: 2 });
  } catch {
    notify("The graph image could not be exported.");
  }
}
