
const axios = require("axios");

const RATE = 0.105;

const emi = (P, n) => {
  const r = RATE / 12;
  return Math.round(
    (P * r * (1 + r) ** n) / ((1 + r) ** n - 1)
  );
};

async function assess(a) {
  const payload = {
    RevolvingUtilizationOfUnsecuredLines:
      Number(a.RevolvingUtilizationOfUnsecuredLines ?? 0),

    age: Number(a.age),

    "NumberOfTime30-59DaysPastDueNotWorse":
      Number(a["NumberOfTime30-59DaysPastDueNotWorse"] ?? 0),

    DebtRatio: Number(a.DebtRatio ?? 0),

    MonthlyIncome: Number(a.MonthlyIncome ?? a.income ?? 0),

    NumberOfOpenCreditLinesAndLoans:
      Number(a.NumberOfOpenCreditLinesAndLoans ?? 0),

    NumberOfTimes90DaysLate:
      Number(a.NumberOfTimes90DaysLate ?? 0),

    NumberRealEstateLoansOrLines:
      Number(a.NumberRealEstateLoansOrLines ?? 0),

    "NumberOfTime60-89DaysPastDueNotWorse":
      Number(a["NumberOfTime60-89DaysPastDueNotWorse"] ?? 0),

    NumberOfDependents: Number(a.NumberOfDependents ?? 0)
  };

  const response = await axios.post(
    `${process.env.ML_URL}/predict`,
    payload,
    { timeout: 10000 }
  );

  const result = response.data;

  return {
    level: result.risk_level,
    probabilities: result.probabilities,
    factors: result.factors || [],
    source: result.source,
    prediction: result.prediction,
    defaultRisk: result.default_risk
  };
}

module.exports = { assess, emi };
