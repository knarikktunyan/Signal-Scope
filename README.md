# SignalScope

SignalScope is a browser based dashboard for plotting, comparing, and analyzing electrical simulation signals from CSV files.

## Main features

- Import and compare multiple CSV files with interactive Plotly waveforms
- Toggle signals, choose colors, switch plot layouts, and export PNG images
- View minimum, maximum, average, RMS, peak-to-peak, and sample count
- Load built-in signal samples and switch between saved light and dark themes
- Process all uploaded data locally in the browser

## Technologies

HTML5, CSS3, vanilla JavaScript, TypeScript, Vite, Plotly.js, Python, pytest, and Playwright.

## Installation

```sh
npm install
python3 -m venv .venv
source .venv/bin/activate
pip install -r tests/requirements.txt
playwright install chromium
```

## Run the application

```sh
npm run dev
```

Open the local URL printed by Vite.

## Run automated tests

With the application running in another terminal:

```sh
source .venv/bin/activate
pytest
```

## Supported CSV format

The first row contains unique column names. The first column contains numeric time values; each remaining column contains one numeric signal. Each data row must have a value for every column.

```csv
Time,Input Voltage,Output Voltage
0.000,0.0,0.0
0.001,1.2,0.8
```
