import React, { useEffect, useState } from "react";

const api = async (path, method = "GET", body) => {
  const r = await fetch("/api" + path, { method, headers: { "Content-Type": "application/json", Authorization: "Bearer " + (localStorage.token || "") },
    body: body ? JSON.stringify(body) : undefined });
  const d = await r.json(); if (!r.ok) throw new Error(d.error || "Something went wrong"); return d;
};
const inr = n => "₹" + Number(n || 0).toLocaleString("en-IN");
const RISK = { Low: "bg-emerald-100 text-emerald-700", Medium: "bg-amber-100 text-amber-700", High: "bg-rose-100 text-rose-700" };
const STATUS = { Pending: "bg-slate-100 text-slate-600", Approved: "bg-emerald-100 text-emerald-700", Rejected: "bg-rose-100 text-rose-700" };
const Badge = ({ cls, children }) => <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${cls}`}>{children}</span>;
const Card = ({ children, className = "" }) => <div className={`bg-white rounded-2xl shadow-sm border border-slate-200 p-5 ${className}`}>{children}</div>;
const input = "w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400";
const btn = "bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg px-4 py-2 text-sm disabled:opacity-50";

function Auth({ onAuth }) {
  const [mode, setMode] = useState("login"), [f, setF] = useState({ email: "user@demo.com", password: "password123" }), [err, setErr] = useState("");
  const submit = async e => { e.preventDefault(); setErr("");
    try { const d = await api("/auth/" + mode, "POST", f); localStorage.token = d.token; localStorage.user = JSON.stringify(d.user); onAuth(d.user); }
    catch (x) { setErr(x.message); } };
  return (<div className="min-h-screen grid place-items-center bg-gradient-to-br from-indigo-50 to-slate-100 p-4">
    <Card className="w-full max-w-sm"><h1 className="text-2xl font-bold text-indigo-700">LoanIQ</h1>
      <p className="text-sm text-slate-500 mb-4">AI-powered loan & credit risk evaluation</p>
      <form onSubmit={submit} className="space-y-3">
        {mode === "register" && <input className={input} placeholder="Full name" onChange={e => setF({ ...f, name: e.target.value })} />}
        <input className={input} placeholder="Email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} />
        <input className={input} type="password" placeholder="Password" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} />
        {err && <p className="text-sm text-rose-600">{err}</p>}
        <button className={btn + " w-full"}>{mode === "login" ? "Log in" : "Create account"}</button>
      </form>
      <button className="text-sm text-indigo-600 mt-3" onClick={() => setMode(mode === "login" ? "register" : "login")}>
        {mode === "login" ? "New here? Register" : "Have an account? Log in"}</button>
      <p className="text-xs text-slate-400 mt-3">Demo: user@demo.com or officer@bank.com / password123</p></Card></div>);
}



const EMPTY = {
  fullName: "",
  phone: "",
  age: "",
  income: "",
  existingDebt: "0",
  creditScore: "",
  employmentType: "salaried",
  employmentYears: "",
  employer: "",
  loanAmount: "",
  tenureMonths: "36",
  purpose: "",
  RevolvingUtilizationOfUnsecuredLines: "0",
  "NumberOfTime30-59DaysPastDueNotWorse": "0",
  DebtRatio: "0",
  MonthlyIncome: "0",
  NumberOfOpenCreditLinesAndLoans: "0",
  NumberOfTimes90DaysLate: "0",
  NumberRealEstateLoansOrLines: "0",
  "NumberOfTime60-89DaysPastDueNotWorse": "0",
  NumberOfDependents: "0"
};

function Apply({ onDone }) {
  const [f, setF] = useState(EMPTY), [res, setRes] = useState(null), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const F = (k, label, type = "number", extra = {}) => (<label className="block text-sm"><span className="text-slate-600">{label}</span>
    <input required className={input} type={type} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} {...extra} /></label>);
  const submit = async e => { e.preventDefault(); setErr(""); setBusy(true);
    try { setRes(await api("/applications", "POST", f)); onDone?.(); } catch (x) { setErr(x.message); } setBusy(false); };
  if (res) return <Result a={res} onNew={() => { setRes(null); setF(EMPTY); }} />;
  return (<form onSubmit={submit} className="space-y-4">
    <Card><h3 className="font-semibold mb-3">1. Personal details</h3><div className="grid sm:grid-cols-3 gap-3">
      {F("fullName", "Full name", "text")}{F("phone", "Phone", "tel")}{F("age", "Age", "number", { min: 18, max: 80 })}</div></Card>
    <Card><h3 className="font-semibold mb-3">2. Financial & employment</h3><div className="grid sm:grid-cols-3 gap-3">
      {F("income", "Monthly income (₹)", "number", { min: 1 })}{F("existingDebt", "Existing monthly EMIs (₹)", "number", { min: 0 })}
      {F("creditScore", "Credit score (300-900)", "number", { min: 300, max: 900 })}
      <label className="block text-sm"><span className="text-slate-600">Employment type</span>
        <select className={input} value={f.employmentType} onChange={e => setF({ ...f, employmentType: e.target.value })}>
          <option value="salaried">Salaried</option><option value="self-employed">Self-employed</option><option value="business">Business owner</option></select></label>
      {F("employmentYears", "Years of experience", "number", { min: 0 })}{F("employer", "Employer / business", "text")}</div></Card>
    <Card><h3 className="font-semibold mb-3">3. Loan requested</h3><div className="grid sm:grid-cols-3 gap-3">
      {F("loanAmount", "Loan amount (₹)", "number", { min: 1000 })}
      <label className="block text-sm"><span className="text-slate-600">Tenure</span>
        <select className={input} value={f.tenureMonths} onChange={e => setF({ ...f, tenureMonths: e.target.value })}>
          {[12, 24, 36, 48, 60, 84, 120].map(m => <option key={m} value={m}>{m} months</option>)}</select></label>
      {F("purpose", "Purpose", "text")}</div></Card>
    <Card>
      <h3 className="font-semibold mb-3">4. Credit history</h3>
      <div className="grid sm:grid-cols-3 gap-3">
        {F("RevolvingUtilizationOfUnsecuredLines", "Credit utilization", "number", { min: 0, step: "any" })}
        {F("NumberOfTime30-59DaysPastDueNotWorse", "Late payments (30–59 days)", "number", { min: 0 })}
        {F("DebtRatio", "Debt ratio", "number", { min: 0, step: "any" })}
        {F("MonthlyIncome", "Monthly income (₹)", "number", { min: 0 })}
        {F("NumberOfOpenCreditLinesAndLoans", "Open credit lines / loans", "number", { min: 0 })}
        {F("NumberOfTimes90DaysLate", "Late payments (90+ days)", "number", { min: 0 })}
        {F("NumberRealEstateLoansOrLines", "Real estate loans", "number", { min: 0 })}
        {F("NumberOfTime60-89DaysPastDueNotWorse", "Late payments (60–89 days)", "number", { min: 0 })}
        {F("NumberOfDependents", "Dependents", "number", { min: 0 })}
      </div>
    </Card>

    {err && <p className="text-rose-600 text-sm">{err}</p>}
    <button className={btn} disabled={busy}>{busy ? "Analysing..." : "Submit & get risk assessment"}</button></form>);
}

function Result({ a, onNew }) {
  const p = a.risk.probabilities || {};
  return (<Card className="max-w-xl"><div className="flex items-center justify-between"><h3 className="font-semibold text-lg">Assessment result</h3>
    <Badge cls={RISK[a.risk.level]}>{a.risk.level} Risk</Badge></div>
    <p className="text-sm text-slate-500 mt-1">Estimated EMI: <b>{inr(a.emi)}</b> / month · Status: {a.status}</p>
    
    {Object.keys(p).length > 0 && (
      <div className="mt-4 space-y-3">
        {[
          { key: "no_default", label: "No Default", color: "bg-emerald-500" },
          { key: "default", label: "Default Risk", color: "bg-rose-500" }
        ].map(item => (
          <div key={item.key} className="text-xs">
            <div className="flex justify-between">
              <span>{item.label}</span>
              <span>{Math.round((p[item.key] || 0) * 100)}%</span>
            </div>
            <div className="h-2 bg-slate-100 rounded">
              <div
                className={`h-2 rounded ${item.color}`}
                style={{ width: `${(p[item.key] || 0) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    )}

    <ul className="mt-4 list-disc list-inside text-sm text-slate-600">{a.risk.factors.map(x => <li key={x}>{x}</li>)}</ul>
    <button className={btn + " mt-4"} onClick={onNew}>New application</button></Card>);
}

function Mine({ refreshKey }) {
  const [rows, setRows] = useState([]);
  useEffect(() => { api("/applications/mine").then(setRows); }, [refreshKey]);
  return (<Card><h3 className="font-semibold mb-3">My applications</h3>{rows.length === 0 && <p className="text-sm text-slate-400">Nothing yet.</p>}
    <div className="divide-y">{rows.map(a => (<div key={a._id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
      <div><b>{inr(a.loanAmount)}</b> · {a.tenureMonths} mo · {a.purpose}<div className="text-xs text-slate-400">{new Date(a.createdAt).toLocaleDateString()}{a.officerNote && " · Note: " + a.officerNote}</div></div>
      <div className="flex gap-2"><Badge cls={RISK[a.risk.level]}>{a.risk.level}</Badge><Badge cls={STATUS[a.status]}>{a.status}</Badge></div></div>))}</div></Card>);
}

function Admin() {
  const [rows, setRows] = useState([]), [stats, setStats] = useState(null), [flt, setFlt] = useState({ risk: "", status: "" });
  const load = () => { api(`/applications?risk=${flt.risk}&status=${flt.status}`).then(setRows); api("/stats").then(setStats); };
  useEffect(load, [flt]);
  const decide = async (id, status) => { const officerNote = prompt("Note for the applicant (optional)") || ""; await api(`/applications/${id}/decision`, "PATCH", { status, officerNote }); load(); };
  const max = stats ? Math.max(1, ...Object.values(stats.risk)) : 1;
  return (<div className="space-y-4">
    {stats && <div className="grid sm:grid-cols-4 gap-3">
      {[["Total", stats.total], ["Pending", stats.pending], ["Approved", stats.approved], ["Disbursed", inr(stats.totalApproved)]].map(([k, v]) => (
        <Card key={k}><div className="text-xs text-slate-500">{k}</div><div className="text-2xl font-bold">{v}</div></Card>))}</div>}
    {stats && <Card><h3 className="font-semibold mb-3">Risk distribution</h3><div className="space-y-2">{Object.entries(stats.risk).map(([k, v]) => (
      <div key={k} className="flex items-center gap-3 text-sm"><span className="w-16">{k}</span>
        <div className="flex-1 h-4 bg-slate-100 rounded"><div className={`h-4 rounded ${k === "Low" ? "bg-emerald-500" : k === "Medium" ? "bg-amber-500" : "bg-rose-500"}`} style={{ width: (v / max) * 100 + "%" }} /></div><span>{v}</span></div>))}</div></Card>}
    <Card><div className="flex flex-wrap gap-3 mb-3 items-center"><h3 className="font-semibold mr-auto">Applications</h3>
      <select className={input + " !w-auto"} value={flt.risk} onChange={e => setFlt({ ...flt, risk: e.target.value })}><option value="">All risk</option><option>Low</option><option>Medium</option><option>High</option></select>
      <select className={input + " !w-auto"} value={flt.status} onChange={e => setFlt({ ...flt, status: e.target.value })}><option value="">All status</option><option>Pending</option><option>Approved</option><option>Rejected</option></select></div>
      <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-slate-500 border-b">
        {["Applicant", "Loan", "EMI", "Credit", "Risk", "Why", "Status", ""].map(h => <th key={h} className="py-2 pr-3 font-medium">{h}</th>)}</tr></thead>
        <tbody>{rows.map(a => (<tr key={a._id} className="border-b align-top">
          <td className="py-2 pr-3">{a.fullName}<div className="text-xs text-slate-400">{inr(a.income)}/mo</div></td>
          <td className="pr-3">{inr(a.loanAmount)}<div className="text-xs text-slate-400">{a.tenureMonths} mo</div></td><td className="pr-3">{inr(a.emi)}</td><td className="pr-3">{a.creditScore}</td>
          <td className="pr-3"><Badge cls={RISK[a.risk.level]}>{a.risk.level}</Badge></td>
          <td className="pr-3 text-xs text-slate-500 max-w-[220px]">{a.risk.factors.join("; ")}</td>
          <td className="pr-3"><Badge cls={STATUS[a.status]}>{a.status}</Badge></td>
          <td className="whitespace-nowrap">{a.status === "Pending" && <><button className="text-emerald-600 mr-2" onClick={() => decide(a._id, "Approved")}>Approve</button>
            <button className="text-rose-600" onClick={() => decide(a._id, "Rejected")}>Reject</button></>}</td></tr>))}</tbody></table></div></Card></div>);
}

export default function App() {
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.user); } catch { return null; } });
  const [tab, setTab] = useState("apply"), [k, setK] = useState(0);
  if (!user) return <Auth onAuth={setUser} />;
  const out = () => { localStorage.clear(); setUser(null); };
  return (<div className="max-w-5xl mx-auto p-4">
    <header className="flex items-center justify-between mb-6"><h1 className="text-xl font-bold text-indigo-700">LoanIQ</h1>
      <div className="flex items-center gap-4 text-sm">
        {user.role === "applicant" && ["apply", "mine"].map(t => <button key={t} onClick={() => setTab(t)} className={tab === t ? "font-semibold text-indigo-700" : "text-slate-500"}>{t === "apply" ? "Apply" : "My applications"}</button>)}
        <span className="text-slate-400">{user.name} ({user.role})</span><button onClick={out} className="text-rose-600">Logout</button></div></header>
    {user.role === "officer" ? <Admin /> : tab === "apply" ? <Apply onDone={() => setK(k + 1)} /> : <Mine refreshKey={k} />}</div>);
}
