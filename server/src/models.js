
const mongoose = require("mongoose");

const User = mongoose.model(
  "User",
  new mongoose.Schema(
    {
      name: String,
      email: {
        type: String,
        unique: true,
        lowercase: true
      },
      password: String,
      role: {
        type: String,
        enum: ["applicant", "officer"],
        default: "applicant"
      }
    },
    { timestamps: true }
  )
);

const Application = mongoose.model(
  "Application",
  new mongoose.Schema(
    {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        index: true
      },

      fullName: String,
      phone: String,
      age: Number,
      income: Number,
      existingDebt: Number,
      creditScore: Number,

      employmentType: {
        type: String,
        enum: ["salaried", "self-employed", "business"]
      },
      employmentYears: Number,
      employer: String,

      loanAmount: Number,
      tenureMonths: Number,
      purpose: String,
      emi: Number,

      RevolvingUtilizationOfUnsecuredLines: Number,
      "NumberOfTime30-59DaysPastDueNotWorse": Number,
      DebtRatio: Number,
      MonthlyIncome: Number,
      NumberOfOpenCreditLinesAndLoans: Number,
      NumberOfTimes90DaysLate: Number,
      NumberRealEstateLoansOrLines: Number,
      "NumberOfTime60-89DaysPastDueNotWorse": Number,
      NumberOfDependents: Number,

      risk: {
        level: String,
        probabilities: {
          no_default: Number,
          default: Number
        },
        prediction: Number,
        defaultRisk: Boolean,
        factors: [String],
        source: String
      },

      status: {
        type: String,
        enum: ["Pending", "Approved", "Rejected"],
        default: "Pending"
      },
      officerNote: String
    },
    { timestamps: true }
  )
);

module.exports = { User, Application };
