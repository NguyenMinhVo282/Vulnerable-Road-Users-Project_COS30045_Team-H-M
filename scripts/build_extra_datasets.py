
"""Build the supplementary datasets used by the website (Q4–Q7).

Mirrors the KNIME cleaning rules exactly so totals reconcile with Q1–Q3:
  * national `raw` sheet, rows with Road user 'Not applicable' / 'Other or unknown' removed
  * blank Died_cases -> 0
Run from the repository root:  python scripts/build_extra_datasets.py
(These four GroupBy aggregations can be reproduced 1:1 in KNIME with
 GroupBy nodes on the same cleaned table.)
"""
from pathlib import Path
import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"

nat = pd.read_excel(DATA / "hospitalisation_injury_publication_sep2023.xlsx", sheet_name="raw")
nat = nat[~nat["Road user"].isin(["Not applicable", "Other or unknown"])].copy()
nat["Died_cases"] = nat["Died_cases"].fillna(0)
assert int(nat["Count of cases"].sum()) == 406646, "clean table must match KNIME (406,646 cases)"

agg = {"Count of cases": "sum", "Bed days": "sum", "Died_cases": "sum"}
cols = {"Count of cases": "cases", "Bed days": "bed_days", "Died_cases": "died"}

# Q4 — mechanism: road user x counterparty
q4 = nat.groupby(["Road user", "Counterparty"], as_index=False).agg(agg).rename(columns=cols)
q4.to_csv(DATA / "q4_counterparty.csv", index=False)

# Q5 — geography: road user x ABS remoteness area
q5 = nat.groupby(["Road user", "ABS remoteness area"], as_index=False).agg(agg).rename(columns=cols)
q5.to_csv(DATA / "q5_remoteness.csv", index=False)

# Q6 — seasonality: road user x month
q6 = nat.groupby(["Road user", "Month"], as_index=False).agg(agg).rename(columns=cols)
q6.to_csv(DATA / "q6_month.csv", index=False)

# Q8 — severity by age: road user x age group (links Chapter 2 to Chapter 3)
q8 = nat.groupby(["Road user", "Age group"], as_index=False).agg(agg).rename(columns=cols)
q8.to_csv(DATA / "q8_age_severity.csv", index=False)

# Q7 — state x year x road user (state workbook, 'raw' sheet block 2: columns 7–13)
st = pd.read_excel(DATA / "state-and-territory-hospitalisation-injury-publication-2023.xlsx", sheet_name="raw", header=None)
blk = st.iloc[2:, 7:14].copy()
blk.columns = ["year", "half", "cause", "road_user", "cases", "bed_days", "state"]
blk = blk.dropna(subset=["state", "road_user"])
blk = blk[blk["road_user"] != "road user"]
blk["year"] = blk["year"].astype(int)
# BITRE suppresses small cells as 'n.p.' (not published): count them, then treat as 0
suppressed = int((blk[["cases", "bed_days"]] == "n.p.").any(axis=1).sum())
print("state cells suppressed (n.p.):", suppressed)
for c in ["cases", "bed_days"]:
    blk[c] = pd.to_numeric(blk[c], errors="coerce").fillna(0).astype(int)
q7 = blk.groupby(["state", "year", "road_user"], as_index=False)[["cases", "bed_days"]].sum()
q7.to_csv(DATA / "q7_state.csv", index=False)

for n, df in {"q4": q4, "q5": q5, "q6": q6, "q7": q7, "q8": q8}.items():
    print(n, df.shape, int(df["cases"].sum()))
