"""EnAS equipment and feature definitions from the public source documentation."""

from typing import TypedDict

ASSET_SIGNALS: dict[str, tuple[str, ...]] = {
    **{f"C{i}": (f"C{i}", f"LS{i}") for i in range(1, 7)},
    **{
        f"J{i}": tuple(f"{prefix}{i}" for prefix in ("TS", "BS", "ES", "RS", "EA", "BA", "VA", "S"))
        for i in (1, 2)
    },
}
SIGNALS = tuple(signal for signals in ASSET_SIGNALS.values() for signal in signals)
ERROR_FLAGS = ("ME", "HE", "UE")
ROUTE = ("C3", "C4", "C5", "C6", "C1", "C2")
FEATURE_NAMES = (
    *(f"{signal}_mean" for signal in SIGNALS),
    *(f"{signal}_change_sum" for signal in SIGNALS),
    "records",
    "observed_s",
    "PV_last",
)


class Candidate(TypedDict):
    asset: str
    feature: str
    deviation: float
    value: float
    baseline: float
