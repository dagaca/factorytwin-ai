"""Domain service for one read-only investigation."""

from typing import Any

from factorytwin.agents import InvestigationGraph, Planner, ReferencePlanner
from factorytwin.config import ProjectPaths
from factorytwin.data import load_events, load_replay, source_checksum
from factorytwin.evidence import EvidenceStore


class InvestigationService:
    def __init__(self, paths: ProjectPaths, planner: Planner | None = None):
        self.replay = load_replay(paths.replay)
        checksum = source_checksum(paths.raw_events)
        if self.replay["meta"]["source_md5"] != checksum:
            raise ValueError("Replay checksum mismatch; regenerate model artifacts")
        self._graph = InvestigationGraph(
            EvidenceStore(load_events(paths.raw_events)), planner or ReferencePlanner()
        )
        self._llm_enabled = planner is not None and planner.name == "langgraph-qwen"

    @property
    def llm_enabled(self) -> bool:
        return self._llm_enabled

    def investigate(self, day: str, index: int) -> dict[str, Any]:
        records = self.replay["days"].get(day)
        if records is None or type(index) is not int or not 0 <= index < len(records):
            raise ValueError("Invalid historical window")
        return self._graph.investigate(day, records[index])
