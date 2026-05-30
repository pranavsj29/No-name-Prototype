"""Shared helpers for workload containers."""

from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any


def env(name: str, default: str = "") -> str:
    return os.environ.get(name, default).strip()


def require_env(name: str) -> str:
    value = env(name)
    if not value:
        raise ValueError(f"Missing required environment variable: {name}")
    return value


def resolve_truth_data_path(raw_path: str) -> Path:
    if raw_path.startswith("file://"):
        raw_path = raw_path[7:]
    path = Path(raw_path)
    if not path.is_absolute():
        path = Path("/data") / path
    return path


def summarize_truth_data(path: Path, data_format: str) -> dict[str, Any]:
    if not path.exists():
        raise FileNotFoundError(f"Truth data not found: {path}")

    text = path.read_text(encoding="utf-8", errors="replace")
    size_bytes = path.stat().st_size
    summary: dict[str, Any] = {
        "path": str(path),
        "format": data_format,
        "size_bytes": size_bytes,
    }

    if data_format == "text":
        lines = [line for line in text.splitlines() if line.strip()]
        summary["records"] = len(lines)
        summary["preview"] = lines[:3]
    elif data_format == "json":
        try:
            payload = json.loads(text)
            if isinstance(payload, list):
                summary["records"] = len(payload)
                summary["preview"] = payload[:2]
            else:
                summary["records"] = 1
                summary["preview"] = payload
        except json.JSONDecodeError:
            lines = [json.loads(line) for line in text.splitlines() if line.strip()]
            summary["records"] = len(lines)
            summary["preview"] = lines[:2]
    elif data_format == "xml":
        summary["records"] = text.count("<")
        summary["preview"] = text[:240]
    else:
        summary["records"] = 0

    return summary


def write_manifest(output_dir: Path, payload: dict[str, Any]) -> Path:
    output_dir.mkdir(parents=True, exist_ok=True)
    manifest_path = output_dir / "manifest.json"
    manifest_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return manifest_path
