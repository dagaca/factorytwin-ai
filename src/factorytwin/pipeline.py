"""Reproducible training, equipment evidence generation, and replay artifacts."""

from typing import Any

import numpy as np
import pandas as pd

from factorytwin.config import CALIBRATION_START, TEST_START, ProjectPaths
from factorytwin.data import load_events, source_checksum, write_json
from factorytwin.domain import ASSET_SIGNALS, ERROR_FLAGS, FEATURE_NAMES, SIGNALS
from factorytwin.features import ChronologicalSplit, chronological_split, make_windows
from factorytwin.models import ModelResults, fit_and_evaluate


def reference_deviations(windows: pd.DataFrame, split: ChronologicalSplit):
    """Compare a signal with the same production variant's normal training reference.

    These scores are inspection candidates, not model feature attribution or causal localization.
    """
    features = windows[list(FEATURE_NAMES)].astype(float)
    deviations = pd.DataFrame(index=windows.index, columns=FEATURE_NAMES, dtype=float)
    baselines = deviations.copy()
    for variant in (1, 2):
        mask = windows.PV_last.eq(variant)
        normal = features.loc[split.train & windows.label_max.eq(0) & mask]
        if normal.empty:
            raise ValueError(f"No normal training reference for production variant {variant}")
        median = normal.median()
        spread = (normal.quantile(0.95) - normal.quantile(0.05)).clip(lower=0.1)
        deviations.loc[mask] = (features.loc[mask] - median).abs() / spread
        baselines.loc[mask] = np.broadcast_to(median.to_numpy(), (int(mask.sum()), len(median)))
    return features, deviations, baselines


def build_replay(
    events: pd.DataFrame,
    windows: pd.DataFrame,
    split: ChronologicalSplit,
    results: ModelResults,
    checksum: str,
) -> dict[str, Any]:
    features, deviations, baselines = reference_deviations(windows, split)
    y = windows.label_max
    meta = {
        "rows": len(events),
        "windows": len(windows),
        "dates": sorted(windows.day.unique().tolist()),
        "train": int(split.train.sum()),
        "cal": int(split.calibration.sum()),
        "test": int(split.test.sum()),
        "train_errors": int(y[split.train].sum()),
        "cal_errors": int(y[split.calibration].sum()),
        "test_errors": int(y[split.test].sum()),
        "thresholds": list(results.thresholds),
        "models": results.metrics,
        "counts": {flag: int(events[flag].sum()) for flag in ERROR_FLAGS},
        "signals": list(SIGNALS),
        "assets": list(ASSET_SIGNALS),
        "source_md5": checksum,
        "schema_version": 1,
    }

    # Vectorize candidate selection; a deterministic first feature wins a tie.
    asset_rows = []
    for signals in ASSET_SIGNALS.values():
        columns = [*(f"{s}_mean" for s in signals), *(f"{s}_change_sum" for s in signals)]
        column_index = deviations[columns].to_numpy().argmax(axis=1)
        row_index = np.arange(len(windows))
        values = features[columns].to_numpy()[row_index, column_index]
        median = baselines[columns].to_numpy()[row_index, column_index]
        distance = deviations[columns].to_numpy()[row_index, column_index]
        asset_rows.append(
            [
                [
                    round(float(score), 3),
                    columns[int(j)],
                    round(float(value), 3),
                    round(float(base), 3),
                ]
                for score, j, value, base in zip(
                    distance, column_index, values, median, strict=True
                )
            ]
        )

    bit_masks = sum(
        windows[f"{signal}_last"].astype(np.int64) * (1 << j) for j, signal in enumerate(SIGNALS)
    )
    recorded_flags = windows.ME_max + 2 * windows.HE_max + 4 * windows.UE_max
    days: dict[str, list] = {}
    for i, row in enumerate(windows.itertuples(index=False)):
        item = [
            row.Timestamp_max.strftime("%H:%M:%S"),
            int(bit_masks.iloc[i]),
            int(row.PV_last),
            int(recorded_flags.iloc[i]),
            int(row.records),
            round(float(results.scores[0][i]), 4),
            round(float(results.scores[1][i]), 4),
            int(results.alerts[0][i]) + 2 * int(results.alerts[1][i]),
            [asset[i] for asset in asset_rows],
        ]
        days.setdefault(row.day, []).append(item)
    choices = [
        (day, i)
        for day, entries in days.items()
        if day >= TEST_START
        for i, row in enumerate(entries)
        if row[3] and row[7] & 2
    ]
    meta["default"] = list(choices[0]) if choices else [next(iter(days)), 0]
    return {"meta": meta, "days": days}


def train_project(paths: ProjectPaths) -> dict[str, Any]:
    events = load_events(paths.raw_events)
    windows = make_windows(events)
    split = chronological_split(windows)
    results = fit_and_evaluate(windows, split)
    replay = build_replay(events, windows, split, results, source_checksum(paths.raw_events))
    write_json(paths.replay, replay, compact=True)
    write_json(
        paths.metrics,
        {
            "split": {"calibration_start": CALIBRATION_START, "test_start": TEST_START},
            **replay["meta"],
        },
    )
    return replay["meta"]
