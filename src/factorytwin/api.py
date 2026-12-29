"""FastAPI application: strict input validation and a local-only read-only API."""

import logging
from threading import Lock
from typing import Annotated

from fastapi import FastAPI, HTTPException
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, ConfigDict, Field, StrictInt, StringConstraints
from starlette.middleware.trustedhost import TrustedHostMiddleware

from factorytwin.agents import Planner
from factorytwin.config import ProjectPaths
from factorytwin.dashboard import render_dashboard
from factorytwin.service import InvestigationService

logger = logging.getLogger(__name__)


class InvestigationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    day: Annotated[str, StringConstraints(pattern=r"^\d{4}-\d{2}-\d{2}$")]
    index: Annotated[StrictInt, Field(ge=0)]


def create_app(paths: ProjectPaths, planner: Planner | None = None) -> FastAPI:
    """Construct a read-only application using an explicit data root."""
    service = InvestigationService(paths, planner)
    document = render_dashboard(service.replay)
    lock = Lock()
    app = FastAPI(
        title="FactoryTwin AI",
        version="1.6.1",
        description="Industrial digital twin, historical replay and evidence verification API",
    )
    app.add_middleware(
        TrustedHostMiddleware, allowed_hosts=["localhost", "127.0.0.1", "testserver"]
    )

    @app.get("/", response_class=HTMLResponse, include_in_schema=False)
    def dashboard() -> HTMLResponse:
        return HTMLResponse(document, headers={"Cache-Control": "no-store"})

    @app.get("/index.html", response_class=HTMLResponse, include_in_schema=False)
    def index() -> HTMLResponse:
        return dashboard()

    @app.get("/api/health")
    def health() -> dict:
        return {"status": "ok", "llm_enabled": service.llm_enabled}

    @app.post("/api/investigate")
    def investigate(request: InvestigationRequest) -> dict:
        try:
            # A local model context is shared; serialize its inference requests.
            with lock:
                return service.investigate(request.day, request.index)
        except ValueError as error:
            raise HTTPException(400, "Invalid window or rejected evidence selection") from error
        except Exception as error:
            logger.exception("Investigation failed")
            raise HTTPException(500, "Investigation failed") from error

    # Hybrid extension is kept separate from the original EnAS replay.
    hybrid_path = paths.root / "data/processed/hybrid.json"
    if hybrid_path.is_file():
        from factorytwin.hybrid_dashboard import load_hybrid, render_hybrid, render_documentation
        from factorytwin.hybrid_agents import graph

        hybrid_data = load_hybrid(paths.root)
        hybrid_document = render_hybrid(hybrid_data)
        hybrid_graph = graph(planner)
        hybrid_products = {
            day: {c["id"]: c for c in value["cycles"]} for day, value in hybrid_data["days"].items()
        }

        class HybridRequest(BaseModel):
            day: str
            product: str
            language: str = "tr"

        @app.get("/hybrid", response_class=HTMLResponse, include_in_schema=False)
        def hybrid_dashboard():
            return HTMLResponse(hybrid_document, headers={"Cache-Control": "no-store"})

        @app.get("/documentation", include_in_schema=False)
        def documentation():
            return HTMLResponse(
                render_documentation(hybrid_data, "/hybrid"), headers={"Cache-Control": "no-store"}
            )

        @app.post("/api/hybrid/investigate")
        def hybrid_investigate(request: HybridRequest):
            c = hybrid_products.get(request.day, {}).get(request.product)
            if not c or not (c["alert"] or c["hold"]) or request.language not in ("tr", "en"):
                raise HTTPException(400, "Invalid synthetic alert")
            with lock:
                result = hybrid_graph.invoke(
                    {
                        "product": c,
                        "baseline": hybrid_data["meta"]["synthetic_model"]["baseline"],
                        "language": request.language,
                    }
                )
            return {key: result[key] for key in ("verified", "recommendation", "runtime")}

    return app
