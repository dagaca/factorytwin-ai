"""Event-driven EnAS replay plus explicitly synthetic downstream extension."""

from __future__ import annotations

import csv
import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest, RandomForestClassifier
from sklearn.metrics import precision_score, recall_score, f1_score
from sklearn.preprocessing import RobustScaler

from factorytwin.config import ProjectPaths, CALIBRATION_START, TEST_START
from factorytwin.data import load_events, load_replay, write_json
from factorytwin.domain import SIGNALS
from factorytwin.operations import simulation, FEATURES, FEATURE_ASSETS, LIMITS, TARGET_RATE

ROUTE = (3, 4, 5, 6, 1, 2, 3)
SEED = 42
MAX_GAP_MS = 120_000
MAX_CYCLE_MS = 240_000


def extract_cycles(g: pd.DataFrame) -> list[list[int]]:
    """Observed rising edges only; strict complete route. IDs are inferred, not source IDs."""
    sensors = [f"LS{i}" for i in range(1, 7)]
    previous = g[sensors].shift(1)
    rises = g[sensors].eq(1) & previous.eq(0)
    result = []
    path = []
    for timestamp, flags in zip(g.ms, rises.to_numpy(), strict=True):
        edges = [i + 1 for i, f in enumerate(flags) if f]
        if not edges:
            continue
        now = int(timestamp)
        if len(edges) != 1:
            path = []
            continue
        sensor = edges[0]
        if path and (now - path[-1] > MAX_GAP_MS or now - path[0] > MAX_CYCLE_MS):
            path = []
        if not path:
            if sensor == 3:
                path = [now]
            continue
        if sensor == ROUTE[len(path)]:
            path.append(now)
            if len(path) == len(ROUTE):
                result.append(path.copy())
                # The observed return can also anchor the next inferred circuit.
                path = [now]
        else:
            path = [now] if sensor == 3 else []
    return result


def train_synthetic(days):
    all_records = [(day, c) for day, info in days.items() for c in info["cycles"]]
    train_all = [c for day, c in all_records if day < CALIBRATION_START]
    train = [c for c in train_all if c["fault"] == "normal"]
    cal = [
        c
        for day, c in all_records
        if CALIBRATION_START <= day < TEST_START and c["fault"] == "normal"
    ]
    test = [c for day, c in all_records if day >= TEST_START]

    def matrix(rows):
        return np.asarray([r["features"] for r in rows], dtype=float)

    x = matrix(train)
    scaler = RobustScaler().fit(x)
    isolation = IsolationForest(n_estimators=150, random_state=SEED, n_jobs=1).fit(
        scaler.transform(x)
    )
    rf = RandomForestClassifier(
        n_estimators=180, min_samples_leaf=3, class_weight="balanced", random_state=SEED, n_jobs=1
    ).fit(matrix(train_all), [c["fault"] != "normal" for c in train_all])

    def iscore(rows):
        return -isolation.score_samples(scaler.transform(matrix(rows)))

    def score(rows):
        return rf.predict_proba(matrix(rows))[:, 1]

    ithreshold = float(np.quantile(iscore(cal), 0.98))
    threshold = max(0.5, float(np.quantile(score(cal), 0.98)))
    y = np.asarray([c["fault"] != "normal" for c in test])

    def evaluate(pred):
        return {
            "test": len(test),
            "positives": int(y.sum()),
            "flags": int(pred.sum()),
            "precision": float(precision_score(y, pred, zero_division=0)),
            "recall": float(recall_score(y, pred, zero_division=0)),
            "f1": float(f1_score(y, pred, zero_division=0)),
        }

    for day, info in days.items():
        if not info["cycles"]:
            continue
        for c, s, i in zip(
            info["cycles"], score(info["cycles"]), iscore(info["cycles"]), strict=True
        ):
            c["score"] = float(s)
            c["alert"] = bool(s > threshold)
            c["isolation_score"] = float(i)
            c["isolation_alert"] = bool(i > ithreshold)
            c["split"] = (
                "test"
                if day >= TEST_START
                else "calibration"
                if day >= CALIBRATION_START
                else "train"
            )
    return {
        "algorithm": "random_forest",
        "train": len(train_all),
        "normal_train": len(train),
        "calibration": len(cal),
        **evaluate(score(test) > threshold),
        "threshold": threshold,
        "comparison": {
            "algorithm": "isolation_forest",
            "threshold": ithreshold,
            **evaluate(iscore(test) > ithreshold),
        },
        "baseline": np.median(x, axis=0).tolist(),
        "seed": SEED,
    }


def build_hybrid(paths: ProjectPaths):
    events = load_events(paths.raw_events)
    real = load_replay(paths.replay)
    events["day"] = events.Timestamp.dt.strftime("%Y-%m-%d")
    events["ms"] = (
        ((events.Timestamp - events.Timestamp.dt.normalize()).dt.total_seconds() * 1000)
        .round()
        .astype(int)
    )
    rng = np.random.default_rng(SEED)
    days = {}
    telemetry_rows = []
    for day, g in events.groupby("day", sort=True):
        bitmask = np.sum(
            g[list(SIGNALS)].to_numpy(dtype=np.int64)
            * (1 << np.arange(len(SIGNALS), dtype=np.int64)),
            axis=1,
        )
        markers = (g.ME + 2 * g.HE + 4 * g.UE).to_numpy()
        pv = g.PV.to_numpy()
        ms = g.ms.to_numpy()
        # Preserve all changes and a heartbeat at least every one second when source observations exist.
        rows = []
        previous = None
        last = -100000
        for t, mask, m, p in zip(ms, bitmask, markers, pv, strict=True):
            snap = (int(mask), int(m), int(p))
            if snap != previous or t - last >= 1000:
                rows.append([int(t), *snap])
                last = t
                previous = snap
        routes = extract_cycles(g)
        variants = [
            int(pv[max(0, np.searchsorted(ms, route[0], side="right") - 1)]) for route in routes
        ]
        cycles, telemetry = simulation(routes, day, rng, variants)
        telemetry_rows.extend(telemetry)
        models = []
        for i, r in enumerate(real["days"][day]):
            h, m, s = map(int, r[0].split(":"))
            end = ((h * 3600 + m * 60 + s) // 10 + 1) * 10000
            if r[3] or r[7] & 2:
                # A window is not displayed before its full 10-second bucket is over.
                top = max(range(len(r[8])), key=lambda j: r[8][j][0]) if r[7] & 2 else -1
                models.append(
                    [end, i, int(r[3]), int(r[7]), r[6], top, r[8][top] if top >= 0 else None]
                )
        start = min(int(ms[0]), cycles[0]["feed"] if cycles else int(ms[0]))
        end = max(int(ms[-1]) + 10000, max((c["done"] for c in cycles), default=0))
        days[day] = {
            "start": start,
            "end": end,
            "raw": rows,
            "cycles": cycles,
            "alarms": models,
            "source_count": len(g),
        }
    synthetic = train_synthetic(days)
    meta = {
        "source_rows": len(events),
        "cycles": sum(len(v["cycles"]) for v in days.values()),
        "seed": SEED,
        "source_model": real["meta"]["models"],
        "synthetic_model": synthetic,
        "signals": list(SIGNALS),
        "assets": real["meta"]["assets"],
        "source_md5": real["meta"]["source_md5"],
        "provenance": "EnAS original sensor snapshots and inferred route; synthetic downstream only.",
        "feature_keys": list(FEATURES),
        "feature_assets": list(FEATURE_ASSETS),
        "quality_limits": LIMITS,
        "target_rate": TARGET_RATE,
        "telemetry_rows": len(telemetry_rows),
    }
    all_cycles = [c for info in days.values() for c in info["cycles"]]
    raw_sample = events.loc[events["LS3"].eq(1)].iloc[0]
    simulated_example = next(c for c in all_cycles if c["hold"])
    meta["documentation"] = {
        "date_from": str(events.Timestamp.min().date()),
        "date_to": str(events.Timestamp.max().date()),
        "recording_days": len(days),
        "signal_count": len(SIGNALS),
        "source_windows": real["meta"]["windows"],
        "source_train": real["meta"]["train"],
        "source_calibration": real["meta"]["cal"],
        "source_test": real["meta"]["test"],
        "source_test_errors": real["meta"]["test_errors"],
        "calibration_start": CALIBRATION_START,
        "test_start": TEST_START,
        "synthetic_events": len(all_cycles) * 10,
        "quality_records": len(all_cycles),
        "quality_holds": sum(c["hold"] for c in all_cycles),
        "stop_records": sum(len(c["stops"]) for c in all_cycles),
        "work_orders": len({c["work_order"] for c in all_cycles}),
        "real_example": {
            "time": str(raw_sample.Timestamp),
            "C3": int(raw_sample.C3),
            "LS3": int(raw_sample.LS3),
            "VA1": int(raw_sample.VA1),
            "PV": int(raw_sample.PV),
        },
        "synthetic_example": {
            k: simulated_example[k]
            for k in (
                "barcode",
                "work_order",
                "variant",
                "weight",
                "weight_target",
                "temperature",
                "seal_pressure",
                "label_ok",
                "quality_reasons",
                "hold",
            )
        },
        "source_link": "https://doi.org/10.5281/zenodo.4742256",
        "provenance": "Real observations and synthetic scenario records remain separate.",
    }
    result = {"meta": meta, "days": days}
    write_json(paths.root / "data/processed/hybrid.json", result, compact=True)
    write_json(paths.root / "reports/hybrid_metrics.json", meta)
    # Explicit simulated event records, separate from the untouched real CSV.
    p = paths.root / "data/processed/synthetic_events.csv"
    with p.open("w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(
            [
                "date",
                "milliseconds_since_midnight",
                "synthetic_product_id",
                "barcode",
                "work_order",
                "shift",
                "variant",
                "equipment",
                "event",
                "temperature_source_units",
                "synthetic_ground_truth",
                "provenance",
            ]
        )
        for day, v in days.items():
            day_rows = []
            for c in v["cycles"]:
                phases = [
                    ("robot", "R1", "approach"),
                    ("grip", "R1", "grip"),
                    ("lift", "R1", "lift"),
                    ("across", "R1", "transfer_complete"),
                    ("release", "R1", "release"),
                    ("arrive", "OUT-01", "arrival"),
                    ("pack", "PKG-01", "pack_start"),
                    ("insert", "PKG-01", "insert"),
                    ("seal", "PKG-01", "seal"),
                    ("done", "OUT-02", "hold" if c["hold"] else "output"),
                ]
                for key, asset, event in phases:
                    day_rows.append(
                        [
                            day,
                            c[key],
                            c["id"],
                            c["barcode"],
                            c["work_order"],
                            c["shift"],
                            c["variant"],
                            asset,
                            event,
                            c["temperature"] if key == "seal" else "",
                            c["fault"],
                            "SYNTHETIC",
                        ]
                    )
            writer.writerows(sorted(day_rows, key=lambda row: (row[1], row[2])))
    with (paths.root / "data/processed/synthetic_telemetry.csv").open(
        "w", newline="", encoding="utf-8"
    ) as f:
        writer = csv.writer(f)
        writer.writerow(
            [
                "date",
                "milliseconds_since_midnight",
                "barcode",
                "equipment",
                "state",
                "motor_current_A",
                "vacuum_magnitude_kPa",
                "sealing_temperature_C",
                "sealing_pressure_bar",
                "measured_weight_g",
                "barcode_read_ok",
                "provenance",
            ]
        )
        writer.writerows(telemetry_rows)
    with (paths.root / "data/processed/synthetic_quality.csv").open(
        "w", newline="", encoding="utf-8"
    ) as f:
        writer = csv.writer(f)
        writer.writerow(
            [
                "date",
                "barcode",
                "work_order",
                "shift",
                "variant",
                "seal_time_ms",
                "weight_g",
                "target_g",
                "temperature_C",
                "pressure_bar",
                "barcode_read_ok",
                "quality_result",
                "reasons",
                "provenance",
            ]
        )
        for day, info in days.items():
            for c in info["cycles"]:
                writer.writerow(
                    [
                        day,
                        c["barcode"],
                        c["work_order"],
                        c["shift"],
                        c["variant"],
                        c["seal"],
                        c["weight"],
                        c["weight_target"],
                        c["temperature"],
                        c["seal_pressure"],
                        c["label_ok"],
                        "HOLD" if c["hold"] else "PASS",
                        "|".join(c["quality_reasons"]),
                        "SYNTHETIC",
                    ]
                )
    with (paths.root / "data/processed/synthetic_downtime.csv").open(
        "w", newline="", encoding="utf-8"
    ) as f:
        writer = csv.writer(f)
        writer.writerow(
            ["date", "asset", "start_ms", "end_ms", "duration_s", "reason", "barcode", "provenance"]
        )
        for day, info in days.items():
            for c in info["cycles"]:
                for stop in c["stops"]:
                    writer.writerow(
                        [
                            day,
                            stop["asset"],
                            stop["start"],
                            stop["end"],
                            (stop["end"] - stop["start"]) / 1000,
                            stop["reason"],
                            c["barcode"],
                            "SYNTHETIC",
                        ]
                    )
    return result
