"""One-shot CJIS-oriented redaction pass for mapping CSV example data."""

from __future__ import annotations

import csv
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA_DIRS = [
    ROOT / "mapping-viewer" / "public" / "data",
    ROOT,  # duplicate AXON_*.csv at repo root
]

# Applied to every cell in every CSV (order matters for overlaps).
GLOBAL_TEXT_SUBS: list[tuple[str, str]] = [
    ("5208787031", "5205550101"),
    ("5206331413", "5205550102"),
    ("520-5898447", "520-555-0103"),
    ("5205898447", "5205550103"),
    ("600942557", "123456789"),
    ("D02290473", "D12345678"),
    ("1GNSCDF03DS126121", "1HGCM82633A123456"),
    ("M1041TR25028340", "M1999XX25000001"),
    ("WILL EXTRADITE TO PIMA COUNTY JAIL IN TUCSON ONLY ", "EXAMPLE WARRANT NOTES REDACTED "),
    ("WILL EXTRADITE TO PIMA COUNTY JAIL IN TUCSON ONLY", "EXAMPLE WARRANT NOTES REDACTED"),
    ("Tucson City Court", "Example City Court"),
    ("JKneppe1", "JOfficer1"),
    ("JSanchez1", "JOfficer1"),
    ("BLichty1", "JOfficer2"),
    ("RVicker1", "JOfficer1"),
    ("VHorner1", "JOfficer1"),
    ("laguirr1", "JOfficer1"),
    ("RMaraci1", "JOfficer1"),
    ("SWright1", "JOfficer1"),
    ("CBurnet1", "JOfficer1"),
    ("SAustin1", "JOfficer1"),
    ("FLopez1", "JOfficer1"),
    ("mtechau1", "JOfficer1"),
    ("201144", "123456"),
    ("203198", "123456"),
    ('"judge":"KLOTZ"', '"judge":"REDACTED"'),
    ("KLOTZ", "REDACTED"),
    ('"assignedOfficer":"51785 "', '"assignedOfficer":"123456 "'),
    ('"obtainingOfficer":"51785"', '"obtainingOfficer":"123456"'),
    ("OBTAININGOFFICER,51785", "OBTAININGOFFICER,123456"),
    ("ASSIGNEDOFFICER,51785", "ASSIGNEDOFFICER,123456"),
    ("32.185075", "32.200000"),
    ("-110.838217", "-110.900000"),
    ("32.1882844", "32.200000"),
    ("-110.9694416", "-110.900000"),
    ("7201-7299", "100-199"),
    ("HOUSENUMBER,7205", "HOUSENUMBER,100"),
    ('"houseNumber":"7205"', '"houseNumber":"100"'),
    ("E Stella Rd", "E Example Rd"),
    ('"street":"E Stella Rd"', '"street":"E Example Rd"'),
    ("STREET,E Stella Rd", "STREET,E Example Rd"),
    ("Mission Manor Park", "Example Park"),
    ("STREETNAME,Stella", "STREETNAME,Example"),
    ('"streetName":"Stella"', '"streetName":"Example"'),
    ('"firstName":"Jose"', '"firstName":"ALEX"'),
    ('"lastName":"Orozco"', '"lastName":"MORGAN"'),
    ('"middleName":"Antonio"', '"middleName":"MICHAEL"'),
    ("LASTNAME,Orozco", "LASTNAME,MORGAN"),
    ("Orozco", "MORGAN"),
    ("Blount", "Jones"),
    ("MIDDLENAME,Antonio", "MIDDLENAME,MICHAEL"),
    ("BIRTHDATE,1987-01-09", "BIRTHDATE,1992-04-15"),
    ('"birthdate":"1987-01-09', '"birthdate":"1992-04-15'),
    ('"firstName":"Nathan"', '"firstName":"Hank"'),
    ('"lastName":"Blount"', '"lastName":"Jones"'),
    ("FIRSTNAME,Nathan", "FIRSTNAME,Hank"),
    ("LASTNAME,Blount", "LASTNAME,Jones"),
    ("FIRSTNAME,ALANSO", "FIRSTNAME,JOHN"),
    ("LASTNAME,MARQUEZ", "LASTNAME,DOE"),
    ("FIRSTNAME,FRANK", "FIRSTNAME,JOHN"),
    ("LASTNAME,LAMPART", "LASTNAME,DOE"),
    ("SILVERADO, PAUL", "DOE, JOHN"),
    ("OFFENDERDOB,1972-08-26", "OFFENDERDOB,1990-01-01"),
    ("VICTIMDOB,1974-01-09", "VICTIMDOB,1990-06-15"),
    ("Sergeant Gutierrez (36036)", "Sergeant Example (123456)"),
    ("Sergeant Gutierrez", "Sergeant Example"),
    ("TWX PR# 52875", "TWX PR# 50000"),
    ("ATL# 365784", "ATL# 000001"),
    ("3135 N Flowing Wells Rd", "100 E Example Blvd"),
    ("Catalina Casitas", "Example Apartments"),
    ("8 W Calle Duraznos, Heroica Nogales, Sonora, Mexico", "100 Example St, Example City, XX, Mexico"),
    ("DeConcini Port", "Example Port"),
    ("Techau", "Officer1"),
    ("103491", "123456"),
    ("CALLER STATES DAUGHTER DOES HAVE MEMORY ISSUES IF SHE FORGETS TO TAKE HER MEDICATION", "CALLER STATES EXAMPLE DISPATCH NOTE REDACTED"),
    ("Building 3, immediately south after entering complex.", "Building 1, example location description redacted."),
]

SANITIZED_NARRATIVE = """********BWC Utilized and Muted when Appropriate********
On 01/07/2026, I was dispatched to Unit 5 of Example Apartments located at 100 E Example Blvd, in reference to a stolen vehicle.

The stolen vehicle is a 2026 white GMC Sierra (AABBCC/AZ, VIN# 12ABC3456DEFG789HI). Example property and owner details redacted for CJIS.

Upon my arrival, I made contact with the reporting party. Investigation continued; narrative truncated for mapping documentation.

NFI.
JOfficer1
123456
ODW/2"""

WARRANT_RAW_PLACEHOLDER = (
    '{"createdAt":"2026-05-29T11:01:33.328Z","data":{"axon":{"assignedOfficer":"123456 ",'
    '"bondAmountCents":25000,"charges":[{"charge":"192c10e6-826f-42c7-932e-59bde7f51bd2"}],'
    '"court":"AZ010011J","expirationDate":"2135-05-29T07:00:00+00:00","extradition":"CO",'
    '"issuedBy":"Example City Court","issuedDate":"2026-05-28T07:00:00+00:00","judge":"REDACTED",'
    '"notes":"EXAMPLE WARRANT NOTES REDACTED","obtainingOfficer":"123456",'
    '"receivedDate":"2026-05-29T07:00:00.000Z","relatedCaseNumber":"P2507250215",'
    '"servedTo":"315753e2-d607-414c-82fe-54b970aafcc6","type":"ARREST",'
    '"warrantNumber":"M1999XX25000001"},"id":"8a39f8ec-42cf-4770-9d38-5ad4aea9ae5d"},'
    '"deleted":false,"friendlyId":"8a39f8ec-42cf-4770-9d38-5ad4aea9ae5d",'
    '"id":"8a39f8ec-42cf-4770-9d38-5ad4aea9ae5d","isDraft":false,"isRestrictedForUser":false}'
)

PERSON_RAW_PLACEHOLDER = (
    '{"@entityType":"Person","axon":{"age":33,"birthdate":"1992-04-15T07:00:00.000Z",'
    '"contact":{"phoneNumbers":[{"type":"HOME","value":"5205550142"}]},'
    '"ethnicity":"UNKNOWN","eyeColor":"BROWN","firstName":"ALEX","hairColor":"BROWN",'
    '"heightIn":64,"identityDocuments":[{"driverLicense":{"class":"CLASS_D","issuingState":"AZ",'
    '"number":"D12345678"},"type":"DRIVERS_LICENSE"}],'
    '"lastName":"MORGAN","middleName":"MICHAEL","race":"WHITE","sex":"MALE","type":"KNOWN"},'
    '"id":"b8452721-90e9-48f2-b342-6156acd5c186","friendlyId":"PER2300027111"}'
)

INCIDENT_RAW_PLACEHOLDER = (
    '{"callsForService":[{"data":{"axon":{"arrivedOn":"2026-10-19T06:17:09+00:00",'
    '"callLogs":[{"action":"Comment","entryTime":"2026-10-19T07:05:03+00:00",'
    '"message":"** Case number P2610190001 has been assigned to event E262910864"},'
    '{"action":"Comment","entryTime":"2026-10-19T07:05:03+00:00",'
    '"message":"** >>>> by: 123456 on terminal: EX01"},'
    '{"action":"Other","entryTime":"2026-10-19T06:08:25+00:00",'
    '"message":"Example location note redacted."}]}}}]}'
)

USER_RAW_PLACEHOLDER = (
    '{"badgeNumber":"123456","firstName":"Hank","id":"a37bd6b1-2f38-4176-a86c-178ad766782c",'
    '"lastName":"Jones","friendlyId":"a37bd6b1-2f38-4176-a86c-178ad766782c"}'
)

RECORDS_LOCATION_RAW = (
    '{"axon":{"addressRange":"100-199","addressType":"STREET_ADDRESS","city":"Tucson",'
    '"country":"USA","district":"T4","houseNumber":"100","lat":32.2,"lon":-110.9,'
    '"postalCode":"85701","postalCodeExt":"0001","score":100,"sector":"7","state":"AZ",'
    '"street":"E Example Rd","streetName":"Example","streetPrefixDirection":"E",'
    '"streetType":"Rd","verified":true,"zone":"T407"},"id":"25e60aa1-455f-5dba-b313-1a9ad516d0a8",'
    '"friendlyId":"LOC2300049806"}'
)

VEHICLE_RAW = (
    '{"axon":{"color":"BLACK","generalDescription":"EXAMPLE VEHICLE DESCRIPTION REDACTED",'
    '"licensePlateMonth":"10","licensePlatePlacement":"REAR","licensePlateYear":2024,'
    '"make":"CHEVROLET","model":"TAHOE","type":"AUTOMOBILES",'
    '"vin":"1HGCM82633A123456","year":2013},'
    '"id":"61598071-0bc9-4184-a63e-b3fdbd652c8c","friendlyId":"VEH2400007437"}'
)

MEDICAL_SUBS = [
    (
        "Laceration above left eye and torn ear lobe.",
        "Example injury description redacted.",
    ),
    (
        "Officers utilized hard hand control",
        "Example injury mechanism redacted",
    ),
    (
        "was uncooperative at first but not combative",
        "example behavior note redacted",
    ),
    ("snapping teeth, uncontrolled defecation", "example behavior redacted"),
    ("ST RAPHAEL'S", "EXAMPLE HOSPITAL"),
]


def apply_global(text: str) -> str:
    for old, new in GLOBAL_TEXT_SUBS:
        text = text.replace(old, new)
    for old, new in MEDICAL_SUBS:
        text = text.replace(old, new)
    text = re.sub(r'"lat"\s*:\s*-?\d+\.\d+', '"lat":32.2', text)
    text = re.sub(r'"lon"\s*:\s*-?\d+\.\d+', '"lon":-110.9', text)
    text = re.sub(r'"houseNumber"\s*:\s*"\d+"', '"houseNumber":"100"', text)
    return text


def redact_row(cells: list[str], filename: str, header: list[str]) -> list[str]:
    out = [apply_global(c) for c in cells]
    col_to_idx = {h: i for i, h in enumerate(header) if h}

    def set_if_col(snowflake_col: str, value: str) -> None:
        idx = col_to_idx.get("Snowflake Column")
        ex_idx = col_to_idx.get("Snowflake Example Data")
        if idx is None or ex_idx is None:
            return
        if len(out) <= max(idx, ex_idx):
            return
        if out[idx].strip().upper() == snowflake_col.upper():
            out[ex_idx] = value

    base = Path(filename).name

    if base == "AXON_NARRATIVES.csv":
        set_if_col("NARRATIVES", SANITIZED_NARRATIVE)
        inner = SANITIZED_NARRATIVE.replace("\\", "\\\\").replace('"', '\\"').replace("\n", "\\n")
        set_if_col("NARRATIVERAWDATA", f'{{"axon":{{"content":"{inner}"}}}}')

    if base == "AXON_PERSONS.csv":
        set_if_col("PERSONRAWDATA", PERSON_RAW_PLACEHOLDER)
        set_if_col("FIRSTNAME", "ALEX")
        set_if_col("LASTNAME", "MORGAN")
        set_if_col("MIDDLENAME", "MICHAEL")

    if base == "AXON_WARRANTS.csv":
        set_if_col("WARRANTRAWDATA", WARRANT_RAW_PLACEHOLDER)
        set_if_col("OBTAININGOFFICER", "123456")
        set_if_col("ASSIGNEDOFFICER", "123456")
        set_if_col("JUDGE", "REDACTED")
        set_if_col("NOTES", "EXAMPLE WARRANT NOTES REDACTED")
        set_if_col("ISSUEDBY", "Example City Court")

    if base == "AXON_INCIDENTS.csv":
        set_if_col("INCIDENTRAWDATA", INCIDENT_RAW_PLACEHOLDER)

    if base == "AXON_USERS.csv":
        set_if_col("USERRAWDATA", USER_RAW_PLACEHOLDER)
        set_if_col("FIRSTNAME", "Hank")
        set_if_col("LASTNAME", "Jones")

    if base == "AXON_RECORDSLOCATIONS.csv":
        set_if_col("RECORDSLOCATIONRAWDATA", RECORDS_LOCATION_RAW)
        set_if_col("HOUSENUMBER", "100")
        set_if_col("LATITUDE", "32.200000")
        set_if_col("LONGITUDE", "-110.900000")

    if base == "AXON_VEHICLES.csv":
        set_if_col("VEHICLERAWDATA", VEHICLE_RAW)
        set_if_col("VIN", "1HGCM82633A123456")

    return out


def process_csv(path: Path) -> bool:
    if not path.is_file():
        return False
    with path.open("r", encoding="utf-8", newline="") as f:
        rows = list(csv.reader(f))
    if not rows:
        return False
    header = rows[0]
    new_rows = [header]
    changed = False
    for row in rows[1:]:
        redacted = redact_row(row, path.name, header)
        if redacted != row:
            changed = True
        while len(redacted) < len(header):
            redacted.append("")
        new_rows.append(redacted[: len(header)])

    if not changed:
        return False

    from io import StringIO

    buf = StringIO()
    writer = csv.writer(buf, lineterminator="\n")
    writer.writerows(new_rows)
    path.write_text(buf.getvalue(), encoding="utf-8", newline="\n")
    return True


def main() -> int:
    touched: list[str] = []
    for data_dir in DATA_DIRS:
        if not data_dir.is_dir():
            continue
        pattern = "AXON_*.csv" if data_dir == ROOT else "*.csv"
        for csv_path in sorted(data_dir.glob(pattern)):
            if process_csv(csv_path):
                touched.append(str(csv_path.relative_to(ROOT)))

    print(f"Redacted {len(touched)} file(s)")
    for p in touched:
        print(f"  {p}")
    return 0


if __name__ == "__main__":
    sys.exit(main())