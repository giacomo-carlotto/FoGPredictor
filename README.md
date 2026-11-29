# FoGPredictor

Prototipo di app per il Freezing of Gait (FoG): interfaccia web (Lovable) + predittore in Python.

## Struttura

```
FoGPredictor/
├── src/, public/, package.json, ...   # frontend Lovable (NON spostare: Lovable li cerca qui)
├── public/data/predictions.json       # GENERATO da predictor/run.py, letto dal frontend
├── predictor/
│   ├── run.py                         # addestra i modelli ed esporta predictions.json
│   ├── requirements.txt
│   └── data/fog_predictor_imu_test_data.csv
└── docs/                              # deliverable e presentazioni
```

## Flusso

```
CSV  ->  predictor/run.py  ->  public/data/predictions.json  ->  frontend (src/lib/predictions.ts)
```

## Come si usa

Aggiornare le predizioni (dopo aver cambiato dati o modello):

```bash
cd predictor
pip install -r requirements.txt
python run.py
```

Poi `git add public/data/predictions.json && git commit && git push`: Lovable sincronizza il branch.

Frontend in locale: `bun install && bun run dev`.
