"""Trains Logistic Regression vs Random Forest, keeps the better one (macro-F1).
Uses SYNTHETIC data so the project runs out of the box. For the final report, swap make_data()
with a real dataset (Kaggle 'Give Me Some Credit' / German Credit) mapped to the same columns."""
import numpy as np, pandas as pd, joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, f1_score
from common import BASE, FEATURES, add_features

def make_data(n=6000, seed=42):
    r = np.random.default_rng(seed)
    d = pd.DataFrame({
        "age": r.integers(21, 66, n),
        "income": r.normal(55000, 25000, n).clip(12000, 300000).round(),
        "employment_years": r.integers(0, 30, n),
        "employment_type": r.integers(0, 3, n),   # 0 salaried, 1 self-employed, 2 business
        "loan_amount": r.normal(500000, 350000, n).clip(20000, 3000000).round(),
        "tenure_months": r.choice([12, 24, 36, 48, 60, 84, 120], n),
        "credit_score": r.normal(690, 80, n).clip(300, 900).round(),
        "existing_debt": r.normal(8000, 9000, n).clip(0, 100000).round()})
    d = add_features(d)
    s = (-0.012 * (d.credit_score - 650) + 2.2 * d.dti + 0.5 * d.lti
         - 0.04 * d.employment_years.clip(0, 10) + 0.25 * (d.employment_type != 0)
         + 0.4 * (d.age < 25) + r.normal(0, 0.35, n))
    d["risk"] = pd.qcut(s, [0, .4, .75, 1], labels=[0, 1, 2]).astype(int)  # Low/Medium/High
    return d

if __name__ == "__main__":
    d = make_data()
    Xtr, Xte, ytr, yte = train_test_split(d[FEATURES], d.risk, test_size=.2, stratify=d.risk, random_state=1)
    models = {
        "logreg": make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000, class_weight="balanced")),
        "random_forest": RandomForestClassifier(n_estimators=250, max_depth=12, class_weight="balanced", random_state=1)}
    best, best_f1 = None, -1
    for name, m in models.items():
        m.fit(Xtr, ytr); p = m.predict(Xte); f1 = f1_score(yte, p, average="macro")
        print(f"\n== {name} (macro-F1 {f1:.3f}) ==\n", classification_report(yte, p, target_names=["Low", "Medium", "High"]))
        if f1 > best_f1: best, best_f1, best_name = m, f1, name
    joblib.dump({"model": best, "name": best_name}, "model.joblib")
    print(f"Saved best model: {best_name}")
