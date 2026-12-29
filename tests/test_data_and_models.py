from pathlib import Path
import unittest


from factorytwin.config import ProjectPaths, SOURCE_MD5
from factorytwin.data import load_events, load_replay, source_checksum
from factorytwin.domain import ERROR_FLAGS, FEATURE_NAMES, SIGNALS
from factorytwin.features import chronological_split, make_windows

ROOT = Path(__file__).resolve().parents[1]
PATHS = ProjectPaths(ROOT)


class DataAndModelTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.events = load_events(PATHS.raw_events)
        cls.windows = make_windows(cls.events)
        cls.replay = load_replay(PATHS.replay)

    def test_published_dataset(self):
        self.assertEqual(source_checksum(PATHS.raw_events), SOURCE_MD5)
        self.assertEqual(len(self.events), 219893)
        self.assertEqual(len(SIGNALS), 28)

    def test_windows_and_schema(self):
        self.assertEqual(len(self.windows), 12081)
        self.assertTrue(all(name in self.windows for name in FEATURE_NAMES))
        self.assertFalse(
            any(name.startswith(ERROR_FLAGS) or name == "label_max" for name in FEATURE_NAMES)
        )

    def test_chronological_split(self):
        split = chronological_split(self.windows)
        self.assertEqual(
            tuple(int(mask.sum()) for mask in (split.train, split.calibration, split.test)),
            (8051, 882, 3148),
        )
        self.assertLess(
            self.windows.day[split.train].max(), self.windows.day[split.calibration].min()
        )
        self.assertLess(
            self.windows.day[split.calibration].max(), self.windows.day[split.test].min()
        )
        self.assertEqual(int(self.windows.label_max[split.test].sum()), 80)

    def test_holdout_results(self):
        meta = self.replay["meta"]
        self.assertEqual(meta["models"]["random_forest"]["confusion"], [[3003, 65], [5, 75]])
        self.assertEqual(meta["models"]["isolation_forest"]["confusion"], [[2510, 558], [78, 2]])

    def test_no_transition_across_date_boundary(self):
        rows = self.events.groupby(self.events.Timestamp.dt.date).head(1)
        windows = make_windows(rows)
        transition_columns = [name for name in FEATURE_NAMES if name.endswith("_change_sum")]
        self.assertEqual(float(windows[transition_columns].sum().sum()), 0.0)


if __name__ == "__main__":
    unittest.main()
