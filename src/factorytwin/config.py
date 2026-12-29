"""Explicit reproducible project settings and source paths."""

from dataclasses import dataclass
from pathlib import Path

WINDOW_SECONDS = 10
RANDOM_SEED = 42
CALIBRATION_START = "2021-01-22"
TEST_START = "2021-02-01"
CALIBRATION_QUANTILE = 0.98
SOURCE_MD5 = "eb4bb9920e84993047e37514a48897ad"
FEATURE_TOLERANCE = 0.00051


@dataclass(frozen=True, slots=True)
class ProjectPaths:
    """Repository layout; all file locations are relative to a chosen root."""

    root: Path

    @property
    def raw_events(self) -> Path:
        return self.root / "data" / "raw" / "enas_events.csv"

    @property
    def replay(self) -> Path:
        return self.root / "data" / "processed" / "replay.json"

    @property
    def metrics(self) -> Path:
        return self.root / "reports" / "model_metrics.json"

    @property
    def dashboard(self) -> Path:
        return self.root / "docs" / "historical.html"
