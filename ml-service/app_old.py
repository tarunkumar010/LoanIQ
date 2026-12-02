# from flask import Flask, request, jsonify
# import joblib, pandas as pd
# from common import BASE, FEATURES, add_features

# app = Flask(__name__)
# bundle = joblib.load("model.joblib"); model = bundle["model"]
# LABELS = ["Low", "Medium", "High"]

# @app.get("/health")
# def health(): return {"ok": True, "model": bundle["name"]}

# @app.post("/predict")
# def predict():
#     row = {k: float(request.json[k]) for k in BASE}
#     x = add_features(pd.DataFrame([row]))
#     p = model.predict_proba(x[FEATURES])[0]
#     factors = []
#     if row["credit_score"] < 650: factors.append("Credit score below 650")
#     if x.dti[0] > 0.5: factors.append(f"High debt-to-income ratio ({x.dti[0]:.0%})")
#     if x.lti[0] > 3: factors.append("Loan is more than 3x annual income")
#     if row["employment_years"] < 2: factors.append("Short employment history")
#     if not factors: factors.append("No major red flags in the inputs")
#     return jsonify(level=LABELS[int(p.argmax())], probabilities=dict(zip(LABELS, [round(float(v), 3) for v in p])),
#                    factors=factors, source="ml:" + bundle["name"])

# if __name__ == "__main__": app.run(port=8000)
