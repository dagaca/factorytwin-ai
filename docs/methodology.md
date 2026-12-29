# Architecture and methodology

## 1. Historical EnAS source model

### Scope of the source-only view

The EnAS demonstration line circulates workpieces around six serial conveyors. Two vacuum handling units are used depending on production variant. The diagram is illustrative and follows the published layout. Each recorded production sequence begins at C3 and ends back at C3. The infeed (IN-01), articulated transfer robot (R1) and outfeed (OUT-01) are clearly labelled illustrative equipment beyond the recorded EnAS scope. They are excluded from sensor state, model inputs, alarms and KPIs. The LS3 bit indicates detection at the C3 position sensor, not a confirmed finished part. A separate user-triggered illustrative cycle animation pauses the replay: an example product traverses the source loop, then the virtual robot picks it up at C3, transfers it and releases it onto the virtual outfeed. This is an illustrative process-layout scenario, not a reconstructed physical part trajectory. The source-only view at `/` or `docs/historical.html` replays recorded digital input/output states; it does not invent physical process measurements, part identities, energy, OEE, or downtime. The separate hybrid extension below introduces explicitly simulated downstream records without modifying the source measurements.

### Source model pipeline

```mermaid
flowchart LR
 A[EnAS source CSV] --> B[Schema validation]
 B --> C[Observed 10 s windows]
 C --> D[Chronological training]
 D --> E[Calibration thresholds]
 E --> F[Holdout metrics]
 E --> G[Replay export]
 G --> H[TR / EN dashboard]
 G --> I[Monitor and select]
 A --> J[Independent raw evidence]
 I --> J --> K[Operator recommendation]
```

- Source: 219,893 event snapshots, 13 recording dates. Timestamp timezone is not specified by the source; it is kept unchanged.
- Features: per-signal mean of binary snapshots, per-signal count of transitions, number of records, observed duration and production variant. The mean is a fraction of recorded snapshots, not time spent ON.
- No interpolation across unobserved windows; transitions reset per recorded date. The last source state in each observed window is reflected in the scene.
- Operator error markers ME, HE and UE are binary evaluation labels, never model feature columns.
- Training before 22 Jan 2021; calibration 22–27 Jan; final holdout 1–2 Feb. The 98th percentile of scores on unmarked calibration windows is the alert threshold. Model scores are not calibrated fault probabilities.
- Isolation Forest uses only unmarked training windows. Random Forest uses training labels. Random seed 42. All evaluation is on the last two dates.
- Results: see reports/model_metrics.json. Unmarked records are not guaranteed normal. The unsupervised benchmark substantially underperforms; it does not drive operator alerts.
- Equipment candidate: variant-conditioned absolute distance from the normal training median divided by the 5th–95th percentile spread (floor 0.1). This is an explanatory heuristic, **not** a causal diagnosis or Random Forest feature attribution.

### Source evidence investigation

```mermaid
flowchart TD
 M[Monitor: RF alert and candidate features] --> P[Plan: choose allowed candidate]
 P --> V[Verify: recompute source feature within exact historical window]
 V --> R[Recommend: human-controlled inspection]
```

The planner receives at most three high-ranked candidates with at least 80% of the top deviation. The default planner is deterministic. If Qwen is enabled, it requests the read-only verify_signal tool with a schema-constrained asset choice; the graph rejects any out-of-scope output. Source timestamp indexing is independent of the processed artifact. A failed verification never returns an equipment candidate as verified. No agent can change PLC state, controls, or source data.

## 2. Time-synchronized hybrid production extension

The primary application (`/hybrid` and `docs/hybrid.html`) combines the historical EnAS replay with an explicitly simulated downstream sequence. A complete LS3→LS4→LS5→LS6→LS1→LS2→LS3 sequence yields an inferred circuit, not a measured product identity. The source contains 2,773 complete inferred circuits.

The discrete-event extension models a single transfer robot (R1), transfer conveyor (OUT-01), packaging cell (PKG-01) and product dispatch. The robot and packaging resources are scheduled without overlapping operations on the same resource. Barcode, work order, shift, production targets, telemetry, stops and quality outcomes are synthetic; the original EnAS archive is immutable.

| Derived dataset | Records | Meaning |
|---|---:|---|
| Synthetic events | 27,730 | Time-ordered downstream operation events |
| Synthetic telemetry | 59,259 | Approximate one-second and event-boundary measurements |
| Synthetic quality | 2,773 | Scenario-specific acceptance checks |
| Synthetic downtime | 173 | Simulated machine-stop intervals |

### Separate downstream models

The downstream feature vector contains robot duration, transfer duration, packing duration, sealing temperature, packaging wait, robot current, minimum vacuum, sealing pressure, weight deviation and barcode read result. Random Forest is trained on simulated normal and injected-fault cycles; Isolation Forest fits normal training cycles only. Chronological train, calibration and test dates match the source split. The calibration threshold uses normal calibration data; the Random Forest threshold is additionally floored at 0.5.

The independent synthetic holdout contains 817 cycles and 84 injected anomalies. Random Forest flags all 84, while Isolation Forest flags 44 and detects 30 of the 84. Results describe the controlled scenario, not real-factory performance. Quality acceptance rules are independent of the anomaly classifier. Neither model predicts future failures or proves root cause.

In the hybrid investigation graph, monitor ranks deviations against the normal-training baseline and considers recorded simulation quality/stop context. The optional bounded planner selects a candidate; verify compares it against the supplied product feature and baseline; recommend returns a human-readable inspection suggestion. These are synthetic observations, not physical failure evidence.

[Data catalogue](../data/README.md) · [Source evaluation](../reports/model_metrics.json) · [Hybrid evaluation](../reports/hybrid_metrics.json)

## 3. Interfaces and deployment

- `GET /api/health` — local service status, optional LLM status.
- `POST /api/investigate` — strict JSON with ISO date string and nonnegative integer `index`; performs retrospective read-only analysis.
- `GET /` — historical EnAS source-only replay.
- `GET /hybrid` — primary unified bilingual operations dashboard.
- `GET /documentation` — standalone documentation.
- `POST /api/hybrid/investigate` — read-only review of an eligible simulated product alert using its date, product ID and language.
- FastAPI OpenAPI schema at `/docs`.
- Loopback address, no CORS allowances and no secrets. Static HTML embeds the precomputed replay, Three.js bundle and local Inter font files. The 3D view is illustrative, supports camera orbit and zoom, and falls back to SVG when WebGL is unavailable.

Tests verify source checksum, schema, chronology, feature leakage restrictions, holdout metrics, correct raw-data reconstruction, rejected invalid requests, language/view switching, event delegation, filters and fallback behavior. Production deployment would require independent validation, real-time ingestion, identity/access management, monitoring, incident labeling, and site-specific safety review.
