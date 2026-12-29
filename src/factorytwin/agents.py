"""Bounded LangGraph investigation: monitor, prioritize, verify, recommend."""

import json
from typing import Any, Protocol, TypedDict

from langgraph.graph import END, START, StateGraph

from factorytwin.domain import ASSET_SIGNALS, Candidate
from factorytwin.evidence import EvidenceStore


class Planner(Protocol):
    """A planner may only select one of the offered read-only candidates."""

    name: str

    def choose(self, candidates: list[Candidate]) -> Candidate: ...


class ReferencePlanner:
    name = "langgraph-reference"

    def choose(self, candidates: list[Candidate]) -> Candidate:
        return candidates[0]


class QwenPlanner:
    name = "langgraph-qwen"

    def __init__(self, model_path: str):
        from llama_cpp import Llama

        self._model = Llama(
            model_path=model_path, n_ctx=2048, n_threads=4, chat_format="chatml", verbose=False
        )

    def choose(self, candidates: list[Candidate]) -> Candidate:
        allowed = [candidate["asset"] for candidate in candidates]
        schema = {
            "type": "object",
            "properties": {
                "tool": {"type": "string", "enum": ["verify_signal"]},
                "asset": {"type": "string", "enum": allowed},
            },
            "required": ["tool", "asset"],
            "additionalProperties": False,
        }
        response = self._model.create_chat_completion(
            messages=[
                {
                    "role": "system",
                    "content": (
                        "Select the strongest unusual equipment signal for the read-only "
                        "verify_signal tool. Do not diagnose a physical fault."
                    ),
                },
                {"role": "user", "content": json.dumps(candidates)},
            ],
            response_format={"type": "json_object", "schema": schema},
            temperature=0,
            max_tokens=64,
        )
        result = json.loads(response["choices"][0]["message"]["content"])
        if result.get("tool") != "verify_signal" or result.get("asset") not in allowed:
            raise ValueError("The language model selected an invalid tool or asset")
        return next(candidate for candidate in candidates if candidate["asset"] == result["asset"])


class InvestigationState(TypedDict, total=False):
    day: str
    record: list
    candidates: list[Candidate]
    chosen: Candidate
    verified: bool
    trace: list[str]
    output: dict[str, Any]


class InvestigationGraph:
    """Compile the graph once; each request receives a fresh state."""

    def __init__(self, evidence: EvidenceStore, planner: Planner):
        self._evidence = evidence
        self._planner = planner

        graph = StateGraph(InvestigationState)
        graph.add_node("monitor", self._monitor)
        graph.add_node("plan", self._plan)
        graph.add_node("verify", self._verify)
        graph.add_node("recommend", self._recommend)
        graph.add_edge(START, "monitor")
        graph.add_edge("monitor", "plan")
        graph.add_edge("plan", "verify")
        graph.add_edge("verify", "recommend")
        graph.add_edge("recommend", END)
        self._graph = graph.compile()

    def _monitor(self, state: InvestigationState) -> dict[str, Any]:
        record = state["record"]
        # Only the supervised detector drives operator alerts; IF is a comparison model.
        candidates: list[Candidate] = []
        if record[7] & 2:
            for asset, value in zip(ASSET_SIGNALS, record[8], strict=True):
                deviation, feature, current, baseline = value
                if deviation > 0:
                    candidates.append(
                        {
                            "asset": asset,
                            "feature": feature,
                            "deviation": deviation,
                            "value": current,
                            "baseline": baseline,
                        }
                    )
        return {
            "candidates": sorted(candidates, key=lambda c: c["deviation"], reverse=True),
            "trace": ["monitor"],
        }

    def _plan(self, state: InvestigationState) -> dict[str, Any]:
        candidates = state["candidates"]
        if not candidates:
            return {"trace": state["trace"] + ["no_candidate"]}
        allowed = [c for c in candidates[:3] if c["deviation"] >= 0.8 * candidates[0]["deviation"]]
        chosen = self._planner.choose(allowed)
        # The planner cannot inject another asset, arbitrary tool, or altered evidence.
        if chosen not in allowed:
            raise ValueError("Planner output outside the allowed evidence set")
        return {"chosen": chosen, "trace": state["trace"] + ["plan"]}

    def _verify(self, state: InvestigationState) -> dict[str, Any]:
        chosen = state.get("chosen")
        if chosen is None:
            return {"trace": state["trace"] + ["skip_verify"], "verified": False}
        record = state["record"]
        check = self._evidence.verify(state["day"], record[0], chosen, record[4])
        return {"verified": check.verified, "trace": state["trace"] + ["verify"]}

    def _recommend(self, state: InvestigationState) -> dict[str, Any]:
        result = {
            "runtime": self._planner.name,
            "trace": state["trace"] + ["recommend"],
            "verified": state["verified"],
            "status": "verified"
            if state["verified"]
            else ("verification_failed" if state.get("chosen") else "no_candidate"),
        }
        if state["verified"]:
            result.update(state["chosen"])
        return {"output": result}

    def investigate(self, day: str, record: list) -> dict[str, Any]:
        return self._graph.invoke({"day": day, "record": record})["output"]
