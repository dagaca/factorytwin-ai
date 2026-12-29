"""Feature engineering for completed, observed 10-second event windows."""

from dataclasses import dataclass

import pandas as pd

from factorytwin.config import CALIBRATION_START, TEST_START, WINDOW_SECONDS
from factorytwin.domain import ERROR_FLAGS, FEATURE_NAMES, SIGNALS


@dataclass(frozen=True)
class ChronologicalSplit:
    train: pd.Series
    calibration: pd.Series
    test: pd.Series


def make_windows(events: pd.DataFrame) -> pd.DataFrame:
    """Aggregate event snapshots; ratios are record-based, not elapsed-time fractions."""
    frame = events.copy()
    frame["day"] = frame.Timestamp.dt.strftime("%Y-%m-%d")
    frame["bucket"] = frame.Timestamp.dt.floor(f"{WINDOW_SECONDS}s")
    frame["label"] = frame[list(ERROR_FLAGS)].max(axis=1)
    # Never carry the previous day's state across a recording boundary.
    transitions = frame.groupby("day")[list(SIGNALS)].diff().abs().fillna(0)
    transitions.columns = [f"{signal}_change" for signal in SIGNALS]
    frame = pd.concat([frame, transitions], axis=1)
    aggregation = {signal: ["mean", "last"] for signal in SIGNALS}
    aggregation.update({f"{signal}_change": ["sum"] for signal in SIGNALS})
    aggregation.update({"Timestamp": ["count", "max", "min"], "PV": ["last"], "label": ["max"]})
    aggregation.update({flag: ["max"] for flag in ERROR_FLAGS})
    windows = frame.groupby(["day", "bucket"]).agg(aggregation)
    windows.columns = ["_".join(column) for column in windows.columns]
    windows = windows.reset_index()
    windows["observed_s"] = (windows.Timestamp_max - windows.Timestamp_min).dt.total_seconds()
    windows["records"] = windows.Timestamp_count
    return windows


def chronological_split(windows: pd.DataFrame) -> ChronologicalSplit:
    train = windows.day < CALIBRATION_START
    calibration = (windows.day >= CALIBRATION_START) & (windows.day < TEST_START)
    test = windows.day >= TEST_START
    if not train.any() or not calibration.any() or not test.any():
        raise ValueError("The configured chronological split contains an empty period")
    return ChronologicalSplit(train, calibration, test)


def feature_matrix(windows: pd.DataFrame):
    """The operator's error annotation is intentionally not in the feature schema."""
    return windows[list(FEATURE_NAMES)].to_numpy(dtype=float)
