import { validateSignalData, type SignalData } from "./validation";

export interface SignalStatistics {
  minimum: number;
  maximum: number;
  average: number;
  rms: number;
  peakToPeak: number;
  samples: number;
}

export function calculateStatistics(data: SignalData): SignalStatistics {
  if (!validateSignalData(data)) throw new Error("Signal data must contain matching, finite time and value arrays.");
  const values: number[] = data.values;
  const minimum: number = values.reduce((current: number, value: number) => Math.min(current, value), values[0]);
  const maximum: number = values.reduce((current: number, value: number) => Math.max(current, value), values[0]);
  const sum: number = values.reduce((total: number, value: number) => total + value, 0);
  const squareSum: number = values.reduce((total: number, value: number) => total + value * value, 0);
  const average: number = sum / values.length;
  const rms: number = Math.sqrt(squareSum / values.length);
  return { minimum, maximum, average, rms, peakToPeak: maximum - minimum, samples: values.length };
}
