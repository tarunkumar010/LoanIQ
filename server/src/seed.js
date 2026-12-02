require("dotenv").config();
const mongoose = require("mongoose"), bcrypt = require("bcryptjs");
const { User, Application } = require("./models");
const { assess, emi } = require("./risk");
(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await User.deleteMany({}); await Application.deleteMany({});
  const pw = await bcrypt.hash("password123", 10);
  await User.create({ name: "Loan Officer", email: "officer@bank.com", password: pw, role: "officer" });
  const u = await User.create({ name: "Demo Applicant", email: "user@demo.com", password: pw });
  const rows = [
    ["Aarav Sharma", 32, 90000, 5000, 780, "salaried", 8, 600000, 60, "Car"],
    ["Priya Das", 27, 45000, 12000, 640, "salaried", 2, 800000, 48, "Home renovation"],
    ["Rohit Mehta", 45, 60000, 30000, 560, "business", 10, 1500000, 36, "Business expansion"],
    ["Sneha Kapoor", 38, 120000, 0, 810, "salaried", 12, 400000, 36, "Education"],
    ["Imran Khan", 24, 30000, 8000, 590, "self-employed", 1, 700000, 24, "Personal"]];
  for (const [fullName, age, income, existingDebt, creditScore, employmentType, employmentYears, loanAmount, tenureMonths, purpose] of rows) {
    const a = { fullName, age, income, existingDebt, creditScore, employmentType, employmentYears, loanAmount, tenureMonths, purpose, phone: "9999999999", employer: "N/A" };
    await Application.create({ ...a, user: u._id, emi: emi(loanAmount, tenureMonths), risk: await assess(a) });
  }
  console.log("Seeded. officer@bank.com / user@demo.com  (password123)"); process.exit();
})();
