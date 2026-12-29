import csv
import unittest
from pathlib import Path
from factorytwin.config import ProjectPaths
from factorytwin.hybrid_dashboard import load_hybrid
from factorytwin.api import create_app
from fastapi.testclient import TestClient

ROOT = Path.cwd()


class OperationsTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.d = load_hybrid(ROOT)

    def test_barcodes_orders_and_quality(self):
        barcodes = set()
        for day, v in self.d["days"].items():
            for c in v["cycles"]:
                self.assertNotIn(c["barcode"], barcodes)
                barcodes.add(c["barcode"])
                self.assertEqual(c["barcode"][:10], "FT" + day.replace("-", ""))
                self.assertTrue(c["work_order"].startswith("WO-"))
                self.assertEqual(c["hold"], bool(c["quality_reasons"]))
                self.assertEqual(
                    "weight_error" in c["quality_reasons"],
                    abs(c["weight"] - c["weight_target"]) > 7,
                )
                self.assertEqual("label_error" in c["quality_reasons"], not c["label_ok"])
                self.assertEqual(
                    c["alert"], c["score"] > self.d["meta"]["synthetic_model"]["threshold"]
                )
                for s in c["stops"]:
                    self.assertGreater(s["end"], s["start"])
                    if s["asset"] == "R1":
                        self.assertTrue(c["robot"] <= s["start"] < s["end"] <= c["release"])
                    else:
                        self.assertTrue(c["pack"] <= s["start"] < s["end"] <= c["seal"])
        self.assertEqual(len(barcodes), 2773)

    def test_exported_telemetry_and_provenance(self):
        with (ROOT / "data/processed/synthetic_telemetry.csv").open() as f:
            rows = list(csv.DictReader(f))
        self.assertEqual(len(rows), self.d["meta"]["telemetry_rows"])
        self.assertTrue(all(r["provenance"] == "SYNTHETIC" for r in rows))
        self.assertEqual(
            [(r["date"], int(r["milliseconds_since_midnight"])) for r in rows],
            sorted((r["date"], int(r["milliseconds_since_midnight"])) for r in rows),
        )

    def test_agent_extended_features(self):
        client = TestClient(create_app(ProjectPaths(ROOT)))
        day, c = next((k, c) for k, v in self.d["days"].items() for c in v["cycles"] if c["hold"])
        response = client.post(
            "/api/hybrid/investigate", json={"day": day, "product": c["id"], "language": "tr"}
        )
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.json()["verified"])
        self.assertIn("Sentetik", response.json()["recommendation"])
