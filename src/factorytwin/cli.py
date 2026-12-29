"""FactoryTwin command line entry point."""

import argparse
import json
from pathlib import Path

from factorytwin.config import ProjectPaths


def main() -> None:
    parser = argparse.ArgumentParser(prog="factorytwin", description="Industrial digital twin")
    parser.add_argument("--root", type=Path, default=Path.cwd(), help="Project root directory")
    commands = parser.add_subparsers(dest="command", required=True)
    serve = commands.add_parser("serve", help="Start the local dashboard and investigation API")
    serve.add_argument("--port", type=int, default=8501)
    serve.add_argument("--model-path", type=Path, help="Optional local GGUF model weights")
    commands.add_parser("train", help="Regenerate anomaly models and historical replay")
    commands.add_parser("build", help="Generate the historical source dashboard")
    commands.add_parser("hybrid-simulate", help="Generate synchronized synthetic extension")
    commands.add_parser("hybrid-build", help="Build self-contained hybrid dashboard")
    commands.add_parser("download-model", help="Download and verify optional local Qwen weights")
    args = parser.parse_args()
    paths = ProjectPaths(args.root.resolve())

    if args.command == "train":
        from factorytwin.pipeline import train_project

        print(json.dumps(train_project(paths), indent=2))
    elif args.command == "build":
        from factorytwin.dashboard import save_dashboard
        from factorytwin.data import load_replay

        save_dashboard(paths.dashboard, load_replay(paths.replay))
        print(f"Dashboard generated: {paths.dashboard}")
    elif args.command == "hybrid-simulate":
        from factorytwin.hybrid import build_hybrid

        print(json.dumps(build_hybrid(paths)["meta"], indent=2))
    elif args.command == "hybrid-build":
        from factorytwin.hybrid_dashboard import save_hybrid

        save_hybrid(paths.root, paths.root / "docs/hybrid.html")
        print("Dashboard generated: docs/hybrid.html")
    elif args.command == "download-model":
        from factorytwin.model_download import download_model

        print(download_model(paths.root / "models"))
    elif args.command == "serve":
        import uvicorn

        from factorytwin.agents import QwenPlanner
        from factorytwin.api import create_app

        planner = QwenPlanner(str(args.model_path)) if args.model_path else None
        uvicorn.run(create_app(paths, planner), host="127.0.0.1", port=args.port)


if __name__ == "__main__":
    main()
