"""Train and evaluate two anomaly detectors on disjoint chronological periods."""

from dataclasses import dataclass
from typing import Any

import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest, RandomForestClassifier
from sklearn.metrics import (
    average_precision_score,
    confusion_matrix,
    precision_recall_fscore_support,
)

from factorytwin.config import CALIBRATION_QUANTILE, RANDOM_SEED
from factorytwin.features import ChronologicalSplit, feature_matrix


@dataclass(frozen=True)
class ModelResults:
    scores: tuple[np.ndarray, np.ndarray]
    alerts: tuple[np.ndarray, np.ndarray]
    thresholds: tuple[float, float]
    metrics: dict[str, Any]


def evaluate(labels: np.ndarray, alerts: np.ndarray, scores: np.ndarray) -> dict[str, Any]:
    precision, recall, f1, _ = precision_recall_fscore_support(
        labels, alerts, average="binary", zero_division=0
    )
    return {
        "precision": round(float(precision), 3),
        "recall": round(float(recall), 3),
        "f1": round(float(f1), 3),
        "average_precision": round(float(average_precision_score(labels, scores)), 3),
        "confusion": confusion_matrix(labels, alerts, labels=[0, 1]).tolist(),
        "alerts": int(alerts.sum()),
    }


def fit_and_evaluate(windows: pd.DataFrame, split: ChronologicalSplit) -> ModelResults:
    """Fit only on training data and derive alert thresholds only from calibration."""
    x = feature_matrix(windows)
    y = windows.label_max.to_numpy()
    normal_train = split.train & (y == 0)
    normal_calibration = split.calibration & (y == 0)
    if len(np.unique(y[split.train])) != 2 or not normal_calibration.any():
        raise ValueError("Insufficient labelled training or calibration windows")
    isolation_forest = IsolationForest(n_estimators=150, random_state=RANDOM_SEED, n_jobs=2)
    random_forest = RandomForestClassifier(
        n_estimators=180,
        max_depth=12,
        min_samples_leaf=2,
        class_weight="balanced_subsample",
        random_state=RANDOM_SEED,
        n_jobs=2,
    )
    isolation_forest.fit(x[normal_train])
    random_forest.fit(x[split.train], y[split.train])
    scores = (-isolation_forest.score_samples(x), random_forest.predict_proba(x)[:, 1])
    thresholds = tuple(
        float(np.quantile(s[normal_calibration], CALIBRATION_QUANTILE)) for s in scores
    )
    alerts = tuple(s >= threshold for s, threshold in zip(scores, thresholds, strict=True))
    metrics = {
        name: evaluate(y[split.test], alert[split.test], score[split.test])
        for name, score, alert in zip(
            ("isolation_forest", "random_forest"), scores, alerts, strict=True
        )
    }
    return ModelResults(scores, alerts, thresholds, metrics)
