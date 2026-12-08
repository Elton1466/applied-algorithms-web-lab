"""Vercel Serverless ASGI entrypoint exposing the unified FastAPI app."""

import sys
from pathlib import Path

SRC_DIR = Path(__file__).resolve().parent.parent / "src"
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from web_api.app import app  # noqa: E402, F401
