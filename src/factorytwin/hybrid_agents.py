"""Synthetic-only evidence graph, with bounded optional local Qwen planner."""

from typing import TypedDict
from langgraph.graph import START, END, StateGraph

from factorytwin.operations import FEATURES as KEYS, FEATURE_ASSETS as ASSETS

TR = {
    "robotTime": "Robot çevrim süresi",
    "transferTime": "Aktarma süresi",
    "packTime": "Ambalaj süresi",
    "sealTemperature": "Kapatma sıcaklığı",
    "packWait": "Ambalaj bekleme süresi",
    "robotCurrent": "Robot motor akımı",
    "vacuumMin": "En düşük vakum",
    "sealPressure": "Kapatma basıncı",
    "weightDeviation": "Paket ağırlık farkı",
    "labelRead": "Barkod okuma sonucu",
}
EN = {
    "robotTime": "Robot cycle duration",
    "transferTime": "Transfer duration",
    "packTime": "Packing duration",
    "sealTemperature": "Sealing temperature",
    "packWait": "Packing queue duration",
    "robotCurrent": "Robot motor current",
    "vacuumMin": "Minimum vacuum",
    "sealPressure": "Sealing pressure",
    "weightDeviation": "Package weight deviation",
    "labelRead": "Barcode read result",
}


class State(TypedDict, total=False):
    product: dict
    baseline: list
    language: str
    candidates: list
    chosen: dict
    verified: bool
    recommendation: str
    runtime: str


def graph(planner=None):
    def monitor(s):
        candidates = []
        for i, (feature, asset) in enumerate(zip(KEYS, ASSETS, strict=True)):
            value = s["product"]["features"][i]
            base = s["baseline"][i]
            candidates.append(
                {
                    "asset": asset,
                    "feature": feature,
                    "value": value,
                    "baseline": base,
                    "deviation": abs(value - base) / max(1, abs(base) * 0.05),
                }
            )
        # The recorded simulated QC rule has priority over unrelated deviations.
        quality = {
            "weight_error": "weightDeviation",
            "seal_temp": "sealTemperature",
            "seal_pressure": "sealPressure",
            "label_error": "labelRead",
        }
        reasons = s["product"].get("quality_reasons", [])
        if reasons:
            wanted = {quality[r] for r in reasons if r in quality}
            candidates = [c for c in candidates if c["feature"] in wanted] or candidates
        elif s["product"].get("stops"):
            wanted = {r["asset"] for r in s["product"]["stops"]}
            candidates = [c for c in candidates if c["asset"] in wanted] or candidates
        best = {}
        for c in sorted(candidates, key=lambda c: c["deviation"], reverse=True):
            best.setdefault(c["asset"], c)
        return {"candidates": list(best.values())}

    def plan(s):
        candidates = s["candidates"]
        chosen = candidates[0]
        runtime = "reference"
        if planner:
            try:
                result = planner.choose(candidates)
                if result in candidates:
                    chosen = result
                    runtime = planner.name
            except (ValueError, RuntimeError, KeyError, StopIteration):
                pass
        return {"chosen": chosen, "runtime": runtime}

    def verify(s):
        c = s["chosen"]
        i = KEYS.index(c["feature"])
        return {
            "verified": c in s["candidates"]
            and c["value"] == s["product"]["features"][i]
            and c["baseline"] == s["baseline"][i]
        }

    def recommend(s):
        tr = s["language"] == "tr"
        c = s["chosen"]
        if not s["verified"]:
            return {
                "recommendation": "Kanıt doğrulanamadı."
                if tr
                else "Evidence could not be verified."
            }
        name = (TR if tr else EN)[c["feature"]]
        action = {
            "R1": (
                "Robotun taşıma sürelerini ve beklemeyi kontrol edin.",
                "Check robot transfer durations and waiting.",
            ),
            "OUT-01": (
                "Aktarma bandı geçiş süresini kontrol edin.",
                "Check transfer conveyor duration.",
            ),
            "PKG-01": (
                "Ambalaj çevrimi, kuyruk ve kapatma sıcaklığını karşılaştırın.",
                "Compare packing cycle, queue and sealing temperature.",
            ),
        }[c["asset"]][0 if tr else 1]
        feature_actions = {
            "weightDeviation": (
                "Paket içeriğini ve tartım kontrolünü doğrulayın.",
                "Check package contents and weighing.",
            ),
            "sealTemperature": (
                "Kapatma sıcaklığını ve ısıtıcı durumunu kontrol edin.",
                "Check sealing temperature and heating status.",
            ),
            "sealPressure": (
                "Kapatma basıncını ve basınç kaydını kontrol edin.",
                "Check sealing pressure and recorded pressure.",
            ),
            "labelRead": (
                "Etiket yerleşimini ve barkod okuyucuyu kontrol edin.",
                "Check label placement and barcode reader.",
            ),
            "vacuumMin": (
                "Vakum tutucuyu ve tutuş sinyalini kontrol edin.",
                "Check the vacuum gripper and grip signal.",
            ),
            "robotCurrent": (
                "Robot motor akımı ve hareket kayıtlarını karşılaştırın.",
                "Compare robot current and movement records.",
            ),
        }
        action = feature_actions.get(c["feature"], (action, action))[0 if tr else 1]
        return {
            "recommendation": f"{name}: {c['value']:.2f} / {c['baseline']:.2f}. {action} "
            + (
                "Sentetik senaryo; gerçek arıza kanıtı değildir."
                if tr
                else "Synthetic scenario; not evidence of a real fault."
            )
        }

    g = StateGraph(State)
    for key, f in (
        ("monitor", monitor),
        ("plan", plan),
        ("verify", verify),
        ("recommend", recommend),
    ):
        g.add_node(key, f)
    g.add_edge(START, "monitor")
    g.add_edge("monitor", "plan")
    g.add_edge("plan", "verify")
    g.add_edge("verify", "recommend")
    g.add_edge("recommend", END)
    return g.compile()
