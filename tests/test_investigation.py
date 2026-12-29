from pathlib import Path
import unittest

from fastapi.testclient import TestClient

from factorytwin.agents import InvestigationGraph
from factorytwin.api import create_app
from factorytwin.config import ProjectPaths
from factorytwin.data import load_events
from factorytwin.evidence import EvidenceStore
from factorytwin.service import InvestigationService

PATHS = ProjectPaths(Path(__file__).resolve().parents[1])


class InvestigationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.service = InvestigationService(PATHS)
        cls.evidence = EvidenceStore(load_events(PATHS.raw_events))
        cls.client = TestClient(create_app(PATHS))

    def test_real_error_window(self):
        result = self.service.investigate("2021-02-01", 282)
        self.assertTrue(result["verified"])
        self.assertEqual(result["asset"], "C6")
        self.assertEqual(result["feature"], "C6_mean")
        self.assertEqual(result["value"], 1.0)
        self.assertEqual(result["trace"], ["monitor", "plan", "verify", "recommend"])

    def test_no_model_alert(self):
        day = "2021-02-01"
        index = next(i for i, r in enumerate(self.service.replay["days"][day]) if not r[7] & 2)
        result = self.service.investigate(day, index)
        self.assertNotIn("asset", result)
        self.assertEqual(result["status"], "no_candidate")

    def test_tampered_value_fails_verification(self):
        r = self.service.replay["days"]["2021-02-01"][282]
        candidate = {
            "asset": "C6",
            "feature": "C6_mean",
            "deviation": 1.25,
            "value": 0.123,
            "baseline": 0.0,
        }
        self.assertFalse(self.evidence.verify("2021-02-01", r[0], candidate, r[4]).verified)

    def test_planner_cannot_modify_evidence(self):
        class InvalidPlanner:
            name = "invalid"

            def choose(self, candidates):
                return {**candidates[0], "value": 999.0}

        graph = InvestigationGraph(self.evidence, InvalidPlanner())
        record = self.service.replay["days"]["2021-02-01"][282]
        with self.assertRaises(ValueError):
            graph.investigate("2021-02-01", record)

    def test_invalid_window(self):
        for day, index in (("unknown", 0), ("2021-02-01", -1), ("2021-02-01", True)):
            with self.subTest(day=day, index=index), self.assertRaises(ValueError):
                self.service.investigate(day, index)

    def test_api_valid_and_invalid(self):
        health = self.client.get("/api/health")
        self.assertEqual(health.status_code, 200)
        self.assertEqual(health.json()["status"], "ok")
        result = self.client.post("/api/investigate", json={"day": "2021-02-01", "index": 282})
        self.assertEqual(result.status_code, 200)
        self.assertEqual(result.json()["asset"], "C6")
        for body in (
            {"day": "2021-02-01", "index": "282"},
            {"day": "2021-02-01", "index": True},
            {"day": "2021-02-01", "index": -1},
            {"day": "invalid", "index": 0},
            {"day": "2021-02-01", "index": 0, "write": True},
        ):
            with self.subTest(body=body):
                self.assertEqual(self.client.post("/api/investigate", json=body).status_code, 422)
        self.assertEqual(
            self.client.post(
                "/api/investigate", json={"day": "2021-02-01", "index": 99999}
            ).status_code,
            400,
        )

    def test_dashboard_entrypoint(self):
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        self.assertIn("FactoryTwin AI", response.text)
        self.assertIn('id="dataset"', response.text)
        self.assertNotIn("__DATA__", response.text)
        self.assertNotIn("onclick=", response.text)


if __name__ == "__main__":
    unittest.main()
