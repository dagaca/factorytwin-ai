import unittest
from pathlib import Path
from fastapi.testclient import TestClient
from factorytwin.api import create_app
from factorytwin.config import ProjectPaths
from factorytwin.hybrid_dashboard import load_hybrid, render_documentation

ROOT = Path.cwd()


class DocumentationTests(unittest.TestCase):
    def test_summary_matches_data(self):
        data = load_hybrid(ROOT)
        M = data["meta"]
        docs = M["documentation"]
        records = [c for v in data["days"].values() for c in v["cycles"]]
        self.assertEqual(docs["quality_records"], len(records))
        self.assertEqual(docs["quality_holds"], sum(c["hold"] for c in records))
        self.assertEqual(docs["stop_records"], sum(len(c["stops"]) for c in records))
        self.assertEqual(docs["work_orders"], len({c["work_order"] for c in records}))
        self.assertEqual(
            docs["source_train"] + docs["source_calibration"] + docs["source_test"],
            docs["source_windows"],
        )

    def test_docs_standalone_no_raw_replay(self):
        html = render_documentation(load_hybrid(ROOT))
        self.assertIn("docs-models", html)
        self.assertIn("219893", html)
        self.assertNotIn("/*DOCS*/", html)
        self.assertNotIn('"days":{', html)
        self.assertLess(len(html), 400000)

    def test_docs_route(self):
        client = TestClient(create_app(ProjectPaths(ROOT)))
        response = client.get("/documentation")
        self.assertEqual(response.status_code, 200)
        self.assertIn("docs-hero", response.text)
        self.assertIn('href="/hybrid"', response.text)
