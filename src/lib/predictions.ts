import { useEffect, useState } from 'react';

// Formato prodotto da predictor/run.py (public/data/predictions.json)
export type PredictionWindow = {
  t0: number;
  t1: number;
  true: number;
  pred: number;
  proba: number[];
  split: 'train' | 'test';
};

export type PredictionData = {
  meta: {
    patient_id: string;
    medication_state: string;
    sampling_hz: number;
    window_s: number;
    hop_s: number;
    duration_s: number;
    model: string;
    train_error: number;
    test_error: number;
    label_names: Record<string, string>;
  };
  windows: PredictionWindow[];
};

export type Episode = { t0: number; t1: number; label: number };

// Finestre consecutive con la stessa classe predetta (diversa da 0) = un episodio
export function groupEpisodes(windows: PredictionWindow[]): Episode[] {
  const out: Episode[] = [];
  for (const w of windows) {
    const last = out[out.length - 1];
    if (w.pred !== 0 && last && last.label === w.pred && w.t0 <= last.t1) last.t1 = w.t1;
    else if (w.pred !== 0) out.push({ t0: w.t0, t1: w.t1, label: w.pred });
  }
  return out;
}

export async function loadPredictions(): Promise<PredictionData> {
  const res = await fetch('/data/predictions.json');
  if (!res.ok) throw new Error(`predictions.json: HTTP ${res.status}`);
  return res.json();
}

// Hook: null finché non è caricato (o se il file non esiste ancora)
export function usePredictions() {
  const [data, setData] = useState<PredictionData | null>(null);
  useEffect(() => {
    loadPredictions().then(setData).catch(() => setData(null));
  }, []);
  return { data, episodes: data ? groupEpisodes(data.windows) : [] };
}
