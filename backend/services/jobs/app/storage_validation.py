from fastapi import HTTPException, status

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
