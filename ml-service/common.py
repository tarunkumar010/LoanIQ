import pandas as pd
BASE = ["age","income","employment_years","employment_type","loan_amount","tenure_months","credit_score","existing_debt"]
FEATURES = BASE + ["dti","lti"]
def add_features(d: pd.DataFrame) -> pd.DataFrame:
    d = d.copy()
    emi = d.loan_amount / d.tenure_months * 1.15
    d["dti"] = (d.existing_debt + emi) / d.income      # debt-to-income
    d["lti"] = d.loan_amount / (d.income * 12)          # loan-to-annual-income
    return d
