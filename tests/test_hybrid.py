import csv
import unittest
from pathlib import Path
from fastapi.testclient import TestClient
from factorytwin.api import create_app
from factorytwin.config import ProjectPaths
from factorytwin.hybrid_dashboard import load_hybrid
from factorytwin.data import source_checksum

ROOT = Path.cwd()


class HybridTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.paths = ProjectPaths(ROOT)
        cls.data = load_hybrid(ROOT)

    def test_source_unchanged(self):
        self.assertEqual(source_checksum(self.paths.raw_events), self.data["meta"]["source_md5"])
        self.assertEqual(sum(v["source_count"] for v in self.data["days"].values()), 219893)

    def test_time_and_resources(self):
        count = 0
        for day, info in self.data["days"].items():
            robot = pack = 0
            for c in info["cycles"]:
                times = [
                    c["feed"],
                    *c["route"],
                    c["robot"],
                    c["grip"],
                    c["lift"],
                    c["across"],
                    c["release"],
                    c["arrive"],
                    c["pack"],
                    c["insert"],
                    c["seal"],
                    c["done"],
                ]
                self.assertEqual(times, sorted(times))
                self.assertEqual(len(c["route"]), 7)
                self.assertGreaterEqual(c["robot"], robot)
                self.assertGreaterEqual(c["pack"], pack)
                robot = c["release"] + 1000
                pack = c["seal"] + 1300
                self.assertEqual(
                    c["alert"], c["score"] > self.data["meta"]["synthetic_model"]["threshold"]
                )
                self.assertTrue(c["id"].startswith("SIM-"))
                count += 1
        self.assertEqual(count, self.data["meta"]["cycles"])

    def test_synthetic_event_provenance(self):
        with (ROOT / "data/processed/synthetic_events.csv").open() as f:
            rows = list(csv.DictReader(f))
        self.assertTrue(all(r["provenance"] == "SYNTHETIC" for r in rows))
        keys = [(r["date"], int(r["milliseconds_since_midnight"])) for r in rows]
        self.assertEqual(keys, sorted(keys))

    def test_agent(self):
        c = TestClient(create_app(self.paths))
        self.assertEqual(c.get("/hybrid").status_code, 200)
        d, p = next(
            (day, p) for day, v in self.data["days"].items() for p in v["cycles"] if p["alert"]
        )
        result = c.post(
            "/api/hybrid/investigate", json={"day": d, "product": p["id"], "language": "tr"}
        )
        self.assertEqual(result.status_code, 200)
        self.assertTrue(result.json()["verified"])
        self.assertEqual(
            c.post(
                "/api/hybrid/investigate", json={"day": d, "product": "invalid", "language": "tr"}
            ).status_code,
            400,
        )
