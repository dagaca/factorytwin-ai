"""Fetch and verify the optional released Qwen model weights."""

import hashlib
import urllib.request
from pathlib import Path

MODEL_FILENAME = "qwen2.5-0.5b-instruct-q4_k_m.gguf"
MODEL_URL = "https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/" + MODEL_FILENAME
MODEL_SHA256 = "74a4da8c9fdbcd15bd1f6d01d621410d31c6fc00986f5eb687824e7b93d7a9db"


def sha256(path: Path) -> str:
    with path.open("rb") as file:
        return hashlib.file_digest(file, "sha256").hexdigest()


def download_model(directory: Path) -> Path:
    directory.mkdir(parents=True, exist_ok=True)
    target = directory / MODEL_FILENAME
    if target.is_file() and sha256(target) == MODEL_SHA256:
        return target
    partial = target.with_suffix(".part")
    try:
        with urllib.request.urlopen(MODEL_URL, timeout=120) as source, partial.open("wb") as dest:
            while chunk := source.read(1024 * 1024):
                dest.write(chunk)
        if sha256(partial) != MODEL_SHA256:
            raise ValueError("Downloaded model checksum mismatch")
        partial.replace(target)
    finally:
        partial.unlink(missing_ok=True)
    return target
