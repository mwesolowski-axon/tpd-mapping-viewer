"""Remove corrupted quote-only Notes tails introduced in some legacy CSV rows."""

from __future__ import annotations

import csv
import re
from io import StringIO
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DIRS = [ROOT / "mapping-viewer" / "public" / "data", ROOT]

def is_quote_junk(value: str) -> bool:
    return not value or not re.sub(r"[\s\"\n]", "", value)


def is_junk_row(row: list[str]) -> bool:
    if not row:
        return True
    return all(is_quote_junk(cell or "") for cell in row)


def clean_notes(row: list[str]) -> list[str]:
    if len(row) <= 6:
        return row
    notes = row[6]
    if not notes:
        return row
    if is_quote_junk(notes):
        row[6] = ""
        return row
    if "Snowflake Specific" in notes and '"' in notes:
        row[6] = "Snowflake Specific"
    return row


def process(path: Path) -> bool:
    with path.open("r", encoding="utf-8", newline="") as f:
        rows = list(csv.reader(f))
    if not rows:
        return False

    cleaned: list[list[str]] = [rows[0]]
    changed = False
    for row in rows[1:]:
        if is_junk_row(row):
            changed = True
            continue
        new_row = list(row)
        before = new_row[6] if len(new_row) > 6 else None
        new_row = clean_notes(new_row)
        if len(new_row) > 6 and new_row[6] != before:
            changed = True
        cleaned.append(new_row)

    if not changed:
        return False

    buf = StringIO()
    writer = csv.writer(buf, lineterminator="\n")
    writer.writerows(cleaned)
    path.write_text(buf.getvalue(), encoding="utf-8", newline="\n")
    return True


def main() -> None:
    count = 0
    for d in DIRS:
        if not d.is_dir():
            continue
        pattern = "AXON_*.csv" if d == ROOT else "*.csv"
        for path in sorted(d.glob(pattern)):
            if process(path):
                count += 1
                print(path.relative_to(ROOT))
    print(f"Cleaned {count} files")


if __name__ == "__main__":
    main()