"""Independently recompute the selected signal using source records."""

from dataclasses import dataclass

import pandas as pd

from factorytwin.config import FEATURE_TOLERANCE, WINDOW_SECONDS
from factorytwin.domain import ASSET_SIGNALS, Candidate


@dataclass(frozen=True, slots=True)
class Verification:
    verified: bool
    value: float | None
    records: int


class EvidenceStore:
    """Immutable-in-use timestamp index for fast, local evidence retrieval."""

    def __init__(self, events: pd.DataFrame):
        self._events = events.set_index("Timestamp", drop=True)
        self._timestamps = self._events.index

    def verify(
        self, day: str, time: str, candidate: Candidate, expected_records: int
    ) -> Verification:
        feature = candidate["feature"]
        signal = feature.removesuffix("_mean").removesuffix("_change_sum")
        if signal not in ASSET_SIGNALS.get(candidate["asset"], ()):
            return Verification(False, None, 0)
        start = pd.Timestamp(f"{day} {time}").floor(f"{WINDOW_SECONDS}s")
        end = start + pd.Timedelta(seconds=WINDOW_SECONDS)
        left = self._timestamps.searchsorted(start, side="left")
        right = self._timestamps.searchsorted(end, side="left")
        events = self._events.iloc[left:right]
        if events.empty or len(events) != expected_records:
            return Verification(False, None, len(events))
        column = events[signal]
        if feature.endswith("_mean"):
            value = float(column.mean())
        elif feature.endswith("_change_sum"):
            if left and self._timestamps[left - 1] >= pd.Timestamp(day):
                column = self._events[signal].iloc[left - 1 : right]
            value = float(column.diff().abs().sum())
        else:
            return Verification(False, None, len(events))
        return Verification(
            abs(value - candidate["value"]) <= FEATURE_TOLERANCE, value, len(events)
        )
