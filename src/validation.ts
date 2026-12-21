export interface SignalData {
  time: number[];
  values: number[];
}

export interface ParsedCsv {
  headers: string[];
  time: number[];
  signals: Record<string, number[]>;
}

export function validateSignalData(data: SignalData): boolean {
  return Array.isArray(data.time) && Array.isArray(data.values) && data.time.length === data.values.length && data.time.length > 0 && data.time.every(Number.isFinite) && data.values.every(Number.isFinite);
}

export function parseCsvText(text: string): ParsedCsv {
  if (!text.trim()) throw new Error("The CSV file is empty.");
  const rows = text.replace(/^\uFEFF/, "").trim().split(/\r?\n/).map((row) => row.split(",").map((cell) => cell.trim()));
  if (rows.length < 2 || rows[0].length < 2) throw new Error("CSV needs a header row and at least one signal column.");
  const headers = rows[0];
  if (!headers[0] || headers.some((header) => !header)) throw new Error("Every CSV column needs a name.");
  if (new Set(headers).size !== headers.length) throw new Error("CSV column names must be unique.");
  const signals: Record<string, number[]> = {};
  for (const header of headers.slice(1)) signals[header] = [];
  const time: number[] = [];
  for (let index = 1; index < rows.length; index += 1) {
    const row = rows[index];
    if (row.length !== headers.length || row.some((cell) => cell === "")) throw new Error(`Row ${index + 1} has missing values or the wrong number of columns.`);
    const numeric = row.map(Number);
    if (numeric.some((value) => !Number.isFinite(value))) throw new Error(`Row ${index + 1} contains a non-numeric value.`);
    time.push(numeric[0]);
    headers.slice(1).forEach((header, columnIndex) => signals[header].push(numeric[columnIndex + 1]));
  }
  if (!time.length) throw new Error("CSV needs at least one data row.");
  return { headers: headers.slice(1), time, signals };
}
