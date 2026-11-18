import csv
import re
from pathlib import Path
from collections import defaultdict

data_dir = Path(__file__).resolve().parents[1] / "public" / "data"
findings = []

ssn_re = re.compile(r'"ssn"|SsnNumber|"number":"\d{9}"', re.I)
phone_520_re = re.compile(r"520[- ]?\d{7}")
vin_re = re.compile(r"\b[A-HJ-NPR-Z0-9]{17}\b")
latlon_re = re.compile(r'"lat":\s*-?\d+\.\d+|"lon":\s*-?\d+\.\d+', re.I)
name_json = re.compile(r'"firstName"|"lastName"|"middleName"')
badge_re = re.compile(r"by:\s*\d{5,6}\s+on terminal", re.I)
cfs_msg = re.compile(r"CALLER STATES|daughter|medication", re.I)
addr_re = re.compile(r"houseNumber|E Stella|7205", re.I)
real_dl = re.compile(r"D0\d{7,8}")
fake_dl = {"D12345678", "D03999903"}
fake_vin = {"12ABC3456DEFG789HI", "AAAAAAAAAAAAAAAAA"}

for csv_path in sorted(data_dir.glob("*.csv")):
    with open(csv_path, "r", encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        if not reader.fieldnames:
            continue
        fields = reader.fieldnames
        for row in reader:
            snowflake_col = row.get(fields[0], "") if fields else ""
            for k, v in row.items():
                if not v or len(v) < 4:
                    continue
                issues = []
                if ssn_re.search(v):
                    issues.append("SSN")
                if name_json.search(v):
                    issues.append("names in JSON")
                if phone_520_re.search(v) and "520555" not in v.replace("-", ""):
                    issues.append("520-area phone (not 555)")
                if real_dl.search(v):
                    dl = real_dl.search(v).group()
                    if dl not in fake_dl:
                        issues.append(f"DL {dl}")
                m = vin_re.search(v)
                if m and m.group() not in fake_vin:
                    issues.append(f"VIN {m.group()}")
                if latlon_re.search(v):
                    issues.append("lat/lon")
                if addr_re.search(v):
                    issues.append("street address")
                if badge_re.search(v):
                    issues.append("CFS badge/terminal")
                if cfs_msg.search(v):
                    issues.append("CFS caller content")
                if "warrantNumber" in v and "M1041" in v:
                    issues.append("warrant number/metadata")
                if "KLOTZ" in v and "judge" in v.lower():
                    issues.append("judge name in warrant")
                if issues:
                    findings.append((csv_path.name, k, snowflake_col, issues, v[:100].replace("\n", " ")))

by_file = defaultdict(list)
for f in findings:
    by_file[f[0]].append(f)

print(f"FILES WITH FLAGS: {len(by_file)}")
for fname in sorted(by_file.keys()):
    items = by_file[fname]
    print(f"\n=== {fname} ({len(items)} row/cols) ===")
    seen = set()
    for it in items:
        key = (it[1], it[2], tuple(it[3]))
        if key in seen:
            continue
        seen.add(key)
        print(f"  {it[1]} / {it[2]}: {', '.join(it[3])}")
    if len(seen) > 25:
        print(f"  (showing unique keys only, total hits {len(items)})")