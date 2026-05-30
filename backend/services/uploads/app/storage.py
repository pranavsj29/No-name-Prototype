import re
from pathlib import Path

from fastapi import HTTPException, UploadFile, status

from app.config import get_settings
from shared_lib.schemas import TruthDataFormat

SUPPORTED_EXTENSIONS: dict[TruthDataFormat, tuple[str, ...]] = {
    "text": (".txt", ".text"),
    "json": (".json", ".jsonl"),
    "xml": (".xml"),
}


def detect_truth_data_format(filename: str) -> TruthDataFormat | None:
    lowered = filename.lower()
    for format_name, extensions in SUPPORTED_EXTENSIONS.items():
        if any(lowered.endswith(ext) for ext in extensions):
            return format_name
    return None


def validate_truth_data_source(source: str) -> TruthDataFormat:
    detected = detect_truth_data_format(source)
    if not detected:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Truth data must be a text (.txt), JSON (.json, .jsonl), or XML (.xml) file.",
        )
    return detected


async def save_truth_data_upload(file: UploadFile) -> tuple[str, str, TruthDataFormat, int]:
    if not file.filename:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file must have a filename.")

    detected = validate_truth_data_source(file.filename)
    safe_name = re.sub(r"[^A-Za-z0-9._-]", "_", file.filename)
    storage = Path(get_settings().storage_path)
    storage.mkdir(parents=True, exist_ok=True)
    destination = storage / "truth-data" / safe_name
    destination.parent.mkdir(parents=True, exist_ok=True)

    content = await file.read()
    destination.write_bytes(content)

    uri = f"file://{destination.resolve().as_posix()}"
    return uri, str(destination.resolve()), detected, len(content)
