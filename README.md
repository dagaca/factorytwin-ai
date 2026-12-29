# FactoryTwin AI

**Industrial Digital Twin · Manufacturing Analytics · Agentic AI**

A bilingual manufacturing operations dashboard that combines a real industrial automation dataset with a time-synchronized, simulated robot and packaging line. FactoryTwin AI turns historical sensor events into a visual production flow, searchable product traceability, anomaly alerts, and evidence-based inspection recommendations.

[![Python](https://img.shields.io/badge/Python-3.11–3.13-3776AB?logo=python&logoColor=white)](https://www.python.org/)
![FastAPI](https://img.shields.io/badge/FastAPI-API-009688?logo=fastapi&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-3D-222222?logo=threedotjs)
[![Data: CC BY 4.0](https://img.shields.io/badge/Data-CC%20BY%204.0-087f73)](https://doi.org/10.5281/zenodo.4742256)
![Version](https://img.shields.io/badge/Version-1.6.1-155e75)

[Product demo](#product-demo) · [Quick start](#quick-start) · [Features](#features) · [Architecture](#architecture) · [Model evaluation](#model-evaluation) · [Türkçe kılavuz](docs/README_TR.md)

## Product demo

[![FactoryTwin AI product demonstration — watch the 28.5-second video](docs/assets/demo-preview.jpg)](https://dagaca.github.io/factorytwin-ai/assets/factorytwin-demo.mp4)

[▶ Watch the demo video (28.5 s)](https://dagaca.github.io/factorytwin-ai/assets/factorytwin-demo.mp4) · [Open the interactive dashboard](https://dagaca.github.io/factorytwin-ai/)

The video follows a product through barcode search, simulated robotic transfer and packaging, traceability, and an evidence-based anomaly investigation.

## Features

| Module | What an operator can do |
|---|---|
| Line overview | Replay the production timeline and inspect the 3D conveyors, vacuum grippers, transfer robot and packaging cell. |
| Production | Follow simulated output, shifts, order progress and hourly targets. |
| Product trace | Search a barcode or work order and replay the product journey from entry to dispatch. |
| Downtime | Review simulated stop intervals, affected stations and recorded reasons. |
| Quality | Review simulated weight, sealing temperature, pressure and barcode checks. |
| Alerts | Inspect actual source anomalies separately from simulated robot and packaging alerts. |
| Docs | Understand data provenance, synthetic assumptions, model results and agent workflow in one interface. |

The entire interface supports Turkish and English. All seven tabs share the same replay clock.

![Quality control](docs/assets/quality-control.png)

## Quick start

### Local application

Python 3.11–3.13, preferably 3.12. No API key or external service required.

```bash
git clone https://github.com/dagaca/factorytwin-ai.git
cd factorytwin-ai
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -e ".[dev]"
factorytwin serve
```

If you already downloaded a ZIP, extract it, open a terminal in the directory containing `pyproject.toml`, and start at `python3 -m venv .venv` (skip the clone and change-directory commands).

Open **http://127.0.0.1:8501/hybrid**. Try barcode `FT202102020002` in the search box, switch languages, or open Docs. Stop the server with Ctrl+C.

### Offline demo

Open [docs/hybrid.html](docs/hybrid.html) directly in a browser. The static dashboard includes the prepared replay and anomaly results; it works without a Python server or CDN. For GitHub Pages, serve the `docs/` directory. Live investigation and optional LLM inference require the local API.

### Optional local LLM

```bash
python -m pip install -e ".[local-llm]"
factorytwin download-model
factorytwin serve --model-path models/qwen2.5-0.5b-instruct-q4_k_m.gguf
```

Qwen2.5 0.5B is optional (approximately 469 MiB). The download is checksum-verified; weights are not included in Git. Without an LLM, the same LangGraph workflow uses a deterministic reference planner. On macOS, building llama-cpp-python may require Xcode Command Line Tools.

## Architecture

```mermaid
flowchart LR
    A["EnAS historical events"] --> B["Validated time windows"]
    B --> C["Random Forest / Isolation Forest"]
    A --> D["Inferred sensor circuits"]
    D --> E["Discrete-event robot & packaging simulation"]
    E --> F["Synthetic telemetry & quality"]
    F --> G["Independent synthetic anomaly models"]
    C --> H["Synchronized replay"]
    G --> H
    H --> I["Bilingual 3D operator dashboard"]
    C --> J["LangGraph investigation"]
    G --> J
    J --> K["Evidence verification"]
    K --> L["Read-only inspection recommendation"]
    L --> I
```

The investigation graph follows **monitor → plan → verify → recommend**. The optional local model selects a bounded inspection candidate; the verification step checks the evidence before producing a recommendation. It does not issue PLC commands or establish physical root causes.

### Data provenance

| Layer | Records / scope | Interpretation |
|---|---:|---|
| Original EnAS data | 219,893 events across 13 recorded days | Historical physical demonstrator sensor and actuator states |
| Inferred circuits | 2,773 complete sensor sequences | Derived cycles, not observed product identities |
| Synthetic extension | 27,730 operation events, 59,259 telemetry records | Simulated robot and packaging process |
| Synthetic quality | 2,773 checks; 107 holds | Explicit simulated acceptance limits |
| Synthetic downtime | 173 stop intervals | Simulated events, not measured factory downtime |

EnAS has no true barcode-level traceability or downstream packaging telemetry. The simulated IDs, work orders, process geometry, quality and production targets are explicitly distinguished from the original dataset. Gaps in source records are unknown, not downtime. [Data catalogue and attribution](data/README.md).

## Model evaluation

Time-ordered training, calibration and independent test partitions. Source operator-error labels are excluded from predictors. Models evaluate completed windows or completed synthetic cycles rather than forecasting future failures.

| Real EnAS holdout | Precision | Recall | F1 | True / false / missed alerts |
|---|---:|---:|---:|---:|
| Random Forest | 53.6% | 93.8% | 68.2% | 75 / 65 / 5 |
| Isolation Forest | 0.4% | 2.5% | 0.6% | 2 / 558 / 78 |

The real test comprises 3,148 ten-second windows, with 80 operator-marked windows. Random Forest is the primary model; Isolation Forest is a benchmark only.

On the separate synthetic holdout of 817 cycles, the synthetic Random Forest identified all 84 injected anomalies (precision/recall/F1 = 100% in this controlled scenario). This is **not** validated factory performance or evidence of generalization to unseen physical faults. Synthetic Isolation Forest achieved 68.2% precision and 35.7% recall.

[Real evaluation report](reports/model_metrics.json) · [Hybrid evaluation report](reports/hybrid_metrics.json) · [Methodology](docs/methodology.md)

![In-application documentation](docs/assets/documentation.png)

## Repository structure

```text
factorytwin-ai/
├── src/factorytwin/          # Python package
│   ├── data.py, features.py # Source validation and feature engineering
│   ├── models.py, pipeline.py # Training, calibration, replay export
│   ├── hybrid.py            # Discrete-event simulation and synthetic models
│   ├── operations.py        # Production, quality and traceability records
│   ├── agents.py, hybrid_agents.py # LangGraph investigation workflows
│   ├── evidence.py, service.py # Evidence and application services
│   ├── api.py, cli.py       # FastAPI and command-line entry points
│   ├── web/                # Original source dashboard
│   └── hybrid_web/         # Unified operator dashboard and in-app Docs
├── frontend/src/           # Three.js scene source and robot animation
├── data/
│   ├── raw/                # Immutable, attributed EnAS source
│   └── processed/          # Derived replay and synthetic CSVs
├── reports/                # Machine-readable evaluation results
├── docs/                   # Static HTML demo, guides and screenshots
├── tests/                  # Python, JavaScript and browser regression tests
├── .github/workflows/      # Continuous integration
├── pyproject.toml          # Python packaging and dependencies
└── package-lock.json       # Locked frontend dependencies
```

## Reproduce and contribute

Run these commands in the repository root after the Python setup. Node.js 22 is recommended for frontend builds.

```bash
npm ci
npm run build:assets
npm run build:hybrid
factorytwin train
factorytwin hybrid-simulate
factorytwin build
factorytwin hybrid-build
ruff check src tests
ruff format --check src tests
python -m unittest discover -s tests -v
node tests/dashboard.test.cjs
node tests/robot_transfer.test.mjs
```

Browser smoke test:

```bash
python -m pip install -e ".[browser]"
python -m playwright install chromium
python tests/unified_tabs_browser.py
```

See [contributing](CONTRIBUTING.md), [changelog](CHANGELOG.md), and [design review](docs/DESIGN_REVIEW.md).

## Limitations and responsible use

This is a read-only industrial digital twin demonstrator, not a live connection to a commercial factory or a certified industrial monitoring system. The 3D layout is illustrative. Operator annotations do not confirm physical failure causes; recommendations identify inspection points only. The API binds to loopback by default. No proprietary employer data, account credentials or model weights are included.

## Attribution

Ögmundsdóttir, G., Bejarano, R., Atmojo, U., Jhunjhunwala, P., Blech, J., & Vyatkin, V. (2021). *Operational data from industrial automation demonstrator EnAS* [Dataset]. Zenodo. [DOI: 10.5281/zenodo.4742256](https://doi.org/10.5281/zenodo.4742256). The dataset and original layout are licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [third-party notices](THIRD_PARTY_NOTICES.md) for assets and upstream dependencies.

Project source is publicly available for technical review; no separate open-source software license is granted at present. Third-party materials retain their original licenses.
