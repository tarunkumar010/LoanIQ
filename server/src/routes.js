const router = require("express").Router();
const bcrypt = require("bcryptjs"), jwt = require("jsonwebtoken");
const { User, Application } = require("./models");
const { assess, emi } = require("./risk");

const sign = u => jwt.sign({ id: u._id, role: u.role, name: u.name }, process.env.JWT_SECRET, { expiresIn: "7d" });
const auth = (req, res, next) => { try { req.user = jwt.verify((req.headers.authorization || "").slice(7), process.env.JWT_SECRET); next(); }
  catch { res.status(401).json({ error: "Please log in" }); } };
const officer = (req, res, next) => req.user.role === "officer" ? next() : res.status(403).json({ error: "Officers only" });
const wrap = fn => (req, res) => fn(req, res).catch(e => res.status(400).json({ error: e.message }));

router.post("/auth/register", wrap(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || (password || "").length < 6) throw new Error("Name, email and 6+ char password required");
  if (await User.findOne({ email })) throw new Error("Email already registered");
  const u = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  res.json({ token: sign(u), user: { name: u.name, role: u.role } });
}));
router.post("/auth/login", wrap(async (req, res) => {
  const u = await User.findOne({ email: (req.body.email || "").toLowerCase() });
  if (!u || !(await bcrypt.compare(req.body.password || "", u.password))) throw new Error("Invalid credentials");
  res.json({ token: sign(u), user: { name: u.name, role: u.role } });
}));


router.post("/applications", auth, wrap(async (req, res) => {
  const b = req.body;
  const n = k => Number(b[k]);

  const a = {
    fullName: b.fullName,
    phone: b.phone,
    employmentType: b.employmentType,
    employer: b.employer,
    purpose: b.purpose,

    age: n("age"),
    income: n("income"),
    existingDebt: n("existingDebt") || 0,
    creditScore: n("creditScore"),
    employmentYears: n("employmentYears"),
    loanAmount: n("loanAmount"),
    tenureMonths: n("tenureMonths"),

    RevolvingUtilizationOfUnsecuredLines:
      n("RevolvingUtilizationOfUnsecuredLines"),

    "NumberOfTime30-59DaysPastDueNotWorse":
      n("NumberOfTime30-59DaysPastDueNotWorse"),

    DebtRatio: n("DebtRatio"),
    MonthlyIncome: n("MonthlyIncome"),

    NumberOfOpenCreditLinesAndLoans:
      n("NumberOfOpenCreditLinesAndLoans"),

    NumberOfTimes90DaysLate:
      n("NumberOfTimes90DaysLate"),

    NumberRealEstateLoansOrLines:
      n("NumberRealEstateLoansOrLines"),

    "NumberOfTime60-89DaysPastDueNotWorse":
      n("NumberOfTime60-89DaysPastDueNotWorse"),

    NumberOfDependents: n("NumberOfDependents")
  };

  if (
    !Number.isFinite(a.age) || a.age < 18 ||
    !Number.isFinite(a.income) || a.income <= 0 ||
    !Number.isFinite(a.loanAmount) || a.loanAmount <= 0 ||
    !Number.isFinite(a.tenureMonths) || a.tenureMonths <= 0
  ) {
    throw new Error("Please check the numbers entered");
  }

  a.emi = emi(a.loanAmount, a.tenureMonths);
  a.risk = await assess(a);

  res.json(await Application.create({
    ...a,
    user: req.user.id
  }));
}));

router.get("/applications/mine", auth, wrap(async (req, res) => res.json(await Application.find({ user: req.user.id }).sort("-createdAt"))));
router.get("/applications", auth, officer, wrap(async (req, res) => {
  const q = {}; if (req.query.risk) q["risk.level"] = req.query.risk; if (req.query.status) q.status = req.query.status;
  res.json(await Application.find(q).sort("-createdAt").limit(200));
}));
router.patch("/applications/:id/decision", auth, officer, wrap(async (req, res) => {
  const { status, officerNote } = req.body;
  if (!["Approved", "Rejected"].includes(status)) throw new Error("Invalid status");
  res.json(await Application.findByIdAndUpdate(req.params.id, { status, officerNote }, { new: true }));
}));
router.get("/stats", auth, officer, wrap(async (req, res) => {
  const all = await Application.find({}, "risk.level status loanAmount");
  const c = (f) => all.filter(f).length;
  res.json({ total: all.length, pending: c(a => a.status === "Pending"), approved: c(a => a.status === "Approved"), rejected: c(a => a.status === "Rejected"),
    risk: { Low: c(a => a.risk.level === "Low"), Medium: c(a => a.risk.level === "Medium"), High: c(a => a.risk.level === "High") },
    totalApproved: all.filter(a => a.status === "Approved").reduce((s, a) => s + a.loanAmount, 0) });
}));
module.exports = router;
