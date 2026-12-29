"""Read and validate EnAS source events without mutating the raw dataset."""

import hashlib
import json
from pathlib import Path
from typing import Any

import pandas as pd

from factorytwin.domain import ERROR_FLAGS, SIGNALS


def source_checksum(path: Path) -> str:
    """Return the published MD5 checksum for data-integrity comparison."""
    with path.open("rb") as file:
        return hashlib.file_digest(file, "md5").hexdigest()


def load_events(path: Path) -> pd.DataFrame:
    """Validate the documented event schema, binary signals and chronological order."""
    events = pd.read_csv(path)
    expected = ("Timestamp", *SIGNALS, *ERROR_FLAGS, "PV")
    if tuple(events.columns) != expected:
        raise ValueError("Unexpected EnAS column schema")
    if events.empty or events.isna().any().any():
        raise ValueError("EnAS events must be non-empty and complete")
    events["Timestamp"] = pd.to_datetime(events["Timestamp"], format="mixed", errors="raise")
    if not events["Timestamp"].is_monotonic_increasing:
        raise ValueError("EnAS timestamps must be chronological")
    if not events[[*SIGNALS, *ERROR_FLAGS]].isin((0, 1)).all().all():
        raise ValueError("Sensor and error fields must be binary")
    if not events["PV"].isin((1, 2)).all():
        raise ValueError("Unsupported production variant")
    return events


def load_replay(path: Path) -> dict[str, Any]:
    with path.open(encoding="utf-8") as file:
        artifact = json.load(file)
    if not {"meta", "days"} <= artifact.keys() or not artifact["days"]:
        raise ValueError("Invalid replay artifact; rerun the training pipeline")
    return artifact


def write_json(path: Path, value: Any, *, compact: bool = False) -> None:
    """Use a neighboring temporary file to avoid leaving partial artifacts."""
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_suffix(path.suffix + ".tmp")
    options = {"separators": (",", ":")} if compact else {"indent": 2}
    temporary.write_text(json.dumps(value, ensure_ascii=False, **options), encoding="utf-8")
    temporary.replace(path)
