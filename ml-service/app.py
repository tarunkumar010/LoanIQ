
from flask import Flask, request, jsonify
import joblib
import pandas as pd
from pathlib import Path

app = Flask(__name__)

# Load the model trained in Jupyter Notebook
MODEL_PATH = Path(__file__).resolve().parent / "credit_risk_model.joblib"
model = joblib.load(MODEL_PATH)

FEATURES = [
    "RevolvingUtilizationOfUnsecuredLines",
    "age",
    "NumberOfTime30-59DaysPastDueNotWorse",
    "DebtRatio",
    "MonthlyIncome",
    "NumberOfOpenCreditLinesAndLoans",
    "NumberOfTimes90DaysLate",
    "NumberRealEstateLoansOrLines",
    "NumberOfTime60-89DaysPastDueNotWorse",
    "NumberOfDependents",
]


@app.get("/health")
def health():
    return jsonify(
        ok=True,
        model="Jupyter Random Forest",
        model_file=MODEL_PATH.name
    )


@app.post("/predict")
def predict():
    try:
        payload = request.get_json(silent=True)

        if not isinstance(payload, dict):
            return jsonify(error="Request body must be a JSON object"), 400

        missing = [feature for feature in FEATURES if feature not in payload]
        if missing:
            return jsonify(
                error="Missing required features",
                missing_features=missing
            ), 400

        row = {}
        for feature in FEATURES:
            value = float(payload[feature])
            if not pd.notna(value):
                raise ValueError(f"{feature} must be a valid number")
            row[feature] = value

        X = pd.DataFrame([row], columns=FEATURES)

        prediction = int(model.predict(X)[0])
        probabilities = model.predict_proba(X)[0]
        classes = list(model.classes_)

        default_probability = float(
            probabilities[classes.index(1)]
        ) if 1 in classes else 0.0

        risk_level = (
            "High" if default_probability >= 0.50
            else "Medium" if default_probability >= 0.25
            else "Low"
        )

        factors = []
        if row["RevolvingUtilizationOfUnsecuredLines"] > 0.8:
            factors.append("High revolving credit utilization")
        if row["age"] < 25:
            factors.append("Young credit applicant")
        if row["NumberOfTime30-59DaysPastDueNotWorse"] > 0:
            factors.append("Previous late payments (30-59 days)")
        if row["NumberOfTimes90DaysLate"] > 0:
            factors.append("Previous payments 90+ days late")
        if row["DebtRatio"] > 0.5:
            factors.append("High debt ratio")
        if row["MonthlyIncome"] <= 0:
            factors.append("Missing or non-positive monthly income")
        if not factors:
            factors.append("No major red flags detected by these simple checks")

        return jsonify(
            prediction=prediction,
            default_risk=bool(prediction == 1),
            risk_level=risk_level,
            probabilities={
                "no_default": round(
                    float(probabilities[classes.index(0)]), 4
                ) if 0 in classes else 0.0,
                "default": round(default_probability, 4)
            },
            factors=factors,
            source="jupyter-random-forest"
        )


       
    except (TypeError, ValueError) as error:
        app.logger.exception("Invalid prediction input")
        return jsonify(error=f"Invalid input: {error}"), 400

    except Exception as error:
        app.logger.exception("Prediction failed")
        return jsonify(error=str(error)), 500



if __name__ == "__main__":
    app.run(host="127.0.0.1", port=8000, debug=False)

