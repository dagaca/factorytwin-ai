# Development guide

Install the package in an isolated environment with `python -m pip install -e ".[dev]"`. Before changing model features, document the rationale, ensure no future operator labels enter the features, and keep the chronological test intact. When changing the UI, update both Turkish and English translations. When changing frontend geometry, run npm ci and npm run build:assets; commit the generated vendor bundle and preserve license files.

Run `ruff check src tests`, `ruff format --check src tests`, `factorytwin train`, `factorytwin hybrid-simulate`, `factorytwin hybrid-build`, `factorytwin build`, `python -m unittest discover -s tests -v` and `node tests/dashboard.test.cjs`. Compare the holdout confusion matrix to prior results and explain intentional changes.

Raw EnAS files remain immutable. Never commit model weights, API secrets or private industrial data. Generated replay and offline dashboard are committed for reproducibility and technical review. The project is publicly available for technical review; no separate open-source code license has been granted. The source dataset is CC BY 4.0 and must retain its attribution.
