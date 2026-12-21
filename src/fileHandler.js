let nextId = 1;

export async function addFiles(fileList, parseCsvText, existingFiles) {
  const files = [...existingFiles];
  const added = [];
  const errors = [];
  for (const file of Array.from(fileList)) {
    if (!file.name.toLowerCase().endsWith(".csv")) {
      errors.push(`${file.name}: choose a CSV file.`);
      continue;
    }
    try {
      const parsed = parseCsvText(await file.text());
      const record = { id: `file-${nextId++}`, name: file.name, ...parsed };
      files.push(record);
      added.push(record);
    } catch (error) {
      errors.push(`${file.name}: ${error.message}`);
    }
  }
  return { files, added, errors };
}

export async function loadSamples(parseCsvText, existingFiles) {
  const sampleNames = ["sine_wave.csv", "square_wave.csv", "noisy_signal.csv", "filter_signals.csv"];
  const sampleFiles = await Promise.all(sampleNames.map(async (name) => {
    const response = await fetch(`/samples/${name}`);
    if (!response.ok) throw new Error(`Could not load ${name}.`);
    return new File([await response.text()], name, { type: "text/csv" });
  }));
  return addFiles(sampleFiles, parseCsvText, existingFiles);
}

export function removeFile(files, id) {
  return files.filter((file) => file.id !== id);
}

export function clearFiles() {
  return [];
}
