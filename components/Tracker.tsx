 "use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Activity, ArrowDownLeft, ArrowUpRight, Bell, CalendarDays, ChartNoAxesCombined, ChevronDown, CircleHelp, CreditCard, FileBarChart, LayoutDashboard, Menu, Plus, Search, Settings, Target, Wallet, X, Tags, Repeat, ReceiptText, SlidersHorizontal, Trash2, TrendingUp, PiggyBank, Home, CircleDollarSign } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { categories, money, Transaction, TransactionPayload, TxType } from "@/lib/data";
import { transactionApi } from "@/lib/api/transactionApi";

const nav = [
  { label: "Overview", href: "/", icon: LayoutDashboard },
  { label: "Transactions", href: "/transactions", icon: ReceiptText },
  { label: "Add transaction", href: "/add-transaction", icon: Plus },
  { label: "Income", href: "/income", icon: ArrowDownLeft },
  { label: "Expenses", href: "/expenses", icon: ArrowUpRight },
  { label: "Categories", href: "/categories", icon: Tags },
  { label: "Analytics", href: "/analytics", icon: ChartNoAxesCombined },
  { label: "Budgets", href: "/budgets", icon: Wallet },
  { label: "Budget details", href: "/budget-details", icon: SlidersHorizontal },
  { label: "Accounts", href: "/accounts", icon: CreditCard },
  { label: "Recurring", href: "/recurring", icon: Repeat },
  { label: "Reports", href: "/reports", icon: FileBarChart },
  { label: "Savings goals", href: "/goals", icon: Target },
  { label: "Notifications", href: "/notifications", icon: Bell },
  { label: "Settings", href: "/settings", icon: Settings }
];
const pageInfo: Record<string, { title: string; sub: string }> = {
  "/": { title: "Good morning,  👋", sub: "Here's what's happening with your money today." },
  "/transactions": { title: "Transactions", sub: "Keep track of every dollar coming in and going out." },
  "/add-transaction": { title: "Add transaction", sub: "Record a new income or expense." },
  "/income": { title: "Income", sub: "A clear view of the money you earn." },
  "/expenses": { title: "Expenses", sub: "Understand where your money goes." },
  "/categories": { title: "Categories", sub: "Organize your transactions your way." },
  "/analytics": { title: "Analytics", sub: "Insights that help you make smarter decisions." },
  "/budgets": { title: "Budgets", sub: "Plan ahead and stay in control of your spending." },
  "/budget-details": { title: "Budget details", sub: "Track category limits and monthly progress." },
  "/accounts": { title: "Accounts", sub: "All your money, in one simple place." },
  "/recurring": { title: "Recurring payments", sub: "Stay ahead of subscriptions and regular bills." },
  "/reports": { title: "Reports", sub: "Your financial story, month by month." },
  "/goals": { title: "Savings goals", sub: "Small steps add up to big milestones." },
  "/notifications": { title: "Notifications", sub: "Important updates about your finances." },
  "/settings": { title: "Settings", sub: "Make your workspace feel like yours." }
};
const fmtDate = (s: string) => new Date(s + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const categoryColors = ["#7668ed", "#2eb89a", "#f5ae52", "#5a9be8", "#e879a9", "#8d9aaa"];

export default function Tracker({ page }: { page: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loadingTransactions, setLoadingTransactions] = useState(true);
  const [apiError, setApiError] = useState("");
  const [savingTransaction, setSavingTransaction] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [form, setForm] = useState({ title: "", amount: "", category: "Food", date: "2026-11-25", type: "expense" as TxType, account: "Main account" });
  const [toast, setToast] = useState("");
  useEffect(() => {
    let active = true;

    const loadTransactions = async () => {
      try {
        setLoadingTransactions(true);
        setApiError("");
        const data = await transactionApi.getAll();
        if (active) setTransactions(Array.isArray(data) ? data : []);
      } catch (error) {
        if (active) {
          const message = error instanceof Error ? error.message : "Unable to load transactions.";
          setApiError(message);
          setToast(message);
        }
      } finally {
        if (active) setLoadingTransactions(false);
      }
    };

    loadTransactions();
    return () => { active = false; };
  }, []);
  const income = transactions.filter(t => t.type === "income").reduce((s,t) => s+t.amount,0);
  const expenses = transactions.filter(t => t.type === "expense").reduce((s,t) => s+t.amount,0);
  const balance = income - expenses;
  const filtered = useMemo(() => transactions.filter(t => (filter === "All" || t.type === filter.toLowerCase()) && (t.title.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase()))), [transactions, filter, search]);
  const addTransaction = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.title.trim() || Number(form.amount) <= 0 || savingTransaction) return;

    const payload: TransactionPayload = {
      title: form.title.trim(),
      amount: Number(form.amount),
      type: form.type,
      category: form.category,
      account: form.account,
      date: form.date
    };

    try {
      setSavingTransaction(true);
      setApiError("");
      const created = await transactionApi.create(payload);
      setTransactions(current => [created, ...current]);
      setForm(current => ({ ...current, title: "", amount: "" }));
      setToast("Transaction saved successfully");
      router.push("/transactions");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to save transaction.";
      setApiError(message);
      setToast(message);
    } finally {
      setSavingTransaction(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await transactionApi.remove(id);
      setTransactions(current => current.filter(t => t._id !== id));
      setToast("Transaction deleted successfully");
      setApiError("");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to delete transaction.";
      setApiError(message);
      setToast(message);
    }
  };
  const recent = [...transactions].sort((a,b) => b.date.localeCompare(a.date)).slice(0,6);
  const spendData = categories.slice(0,6).map((c,i) => ({ name:c, value: transactions.filter(t=>t.category===c && t.type==="expense").reduce((s,t)=>s+t.amount,0), color:categoryColors[i] })).filter(d=>d.value>0);
  const monthly = [{m:"Jun",income:3600,expense:2400},{m:"Jul",income:3900,expense:2700},{m:"Aug",income:4200,expense:2600},{m:"Sep",income:4100,expense:3000},{m:"Oct",income:4600,expense:2900},{m:"Nov",income:5050,expense:1380}];
  const info = pageInfo[page] || pageInfo["/"];
  const title = page === "/budget-details" ? "Monthly budget" : info.title;
  const txTable = (items: Transaction[]) => <div className="table-wrap"><table><thead><tr><th>TRANSACTION</th><th>CATEGORY</th><th>DATE</th><th>ACCOUNT</th><th className="right">AMOUNT</th><th></th></tr></thead><tbody>{items.map(t=><tr key={t._id}><td><div className="tx-name"><span className={`tx-icon ${t.type}`}><CircleDollarSign size={17}/></span><span><b>{t.title}</b><small>{t.type==="income"?"Money received":"Money spent"}</small></span></div></td><td><span className="pill">{t.category}</span></td><td>{fmtDate(t.date)}</td><td>{t.account}</td><td className={`right amount ${t.type}`}>{t.type==="income"?"+":"−"}{money(t.amount)}</td><td><button className="icon-btn danger" title="Delete transaction" onClick={()=>remove(t._id)}><Trash2 size={15}/></button></td></tr>)}</tbody></table>{items.length===0&&<div className="empty">{loadingTransactions ? "Loading transactions..." : apiError ? "Transactions could not be loaded. Check your backend connection." : "No transactions found. Try another filter or add a transaction."}</div>}</div>;
  const stat = (label:string,value:string,change:string,kind:"purple"|"green"|"orange"|"blue",icon:React.ReactNode) => <div className="stat-card"><div className="stat-top"><span>{label}</span><span className={`stat-icon ${kind}`}>{icon}</span></div><div className="stat-value">{value}</div><div className="stat-foot"><span className="positive">↗ {change}</span><span>vs last month</span></div></div>;
  const chart = (data:any[]=monthly) => <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><BarChart data={data} barGap={8}><CartesianGrid stroke="#eef0f5" vertical={false}/><XAxis dataKey="m" axisLine={false} tickLine={false} tick={{fill:"#98a0b1",fontSize:12}}/><YAxis axisLine={false} tickLine={false} tick={{fill:"#98a0b1",fontSize:11}} tickFormatter={v=>"$"+v/1000+"k"}/><Tooltip formatter={(v:any)=>money(Number(v))}/><Bar dataKey="income" fill="#7668ed" radius={[5,5,0,0]} maxBarSize={22}/><Bar dataKey="expense" fill="#c9c4fb" radius={[5,5,0,0]} maxBarSize={22}/></BarChart></ResponsiveContainer></div>;
  const cardTitle = (t:string,sub?:string,action?:React.ReactNode)=><div className="card-heading"><div><h3>{t}</h3>{sub&&<p>{sub}</p>}</div>{action}</div>;
  const renderPage = () => {
    if (page === "/" || page === "/analytics" || page === "/reports") return <><div className="stats-grid">{stat("Total balance",money(balance),"+12.8%","purple",<Wallet size={18}/>)}{stat("Total income",money(income),"+8.2%","green",<ArrowDownLeft size={18}/>)}{stat("Total expenses",money(expenses),"-4.6%","orange",<ArrowUpRight size={18}/>)}{stat("Savings rate",income?Math.round((balance/income)*100)+"%":"0%","+6.4%","blue",<PiggyBank size={18}/>)}</div><div className="two-col"><section className="panel">{cardTitle(page==="/reports"?"Income & expense report":"Cash flow", "Your income and expenses over the last 6 months",<button className="select-btn">Last 6 months <ChevronDown size={14}/></button>)}{chart()}</section><section className="panel">{cardTitle("Spending breakdown","Where your money goes")}{spendData.length?<div className="donut-layout"><div className="donut"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={spendData} dataKey="value" nameKey="name" innerRadius={54} outerRadius={78} paddingAngle={3}>{spendData.map((d,i)=><Cell key={i} fill={d.color}/>)}</Pie><Tooltip formatter={(v:any)=>money(Number(v))}/></PieChart></ResponsiveContainer></div><div className="legend">{spendData.map(d=><div key={d.name}><i style={{background:d.color}}/><span>{d.name}</span><b>{money(d.value)}</b></div>)}</div></div>:<div className="empty">Add expenses to see your breakdown.</div>}</section></div><section className="panel">{cardTitle("Recent transactions","Your latest activity",<Link className="text-link" href="/transactions">View all <ArrowUpRight size={14}/></Link>)}{txTable(recent)}</section></>;
    if (page === "/transactions" || page === "/income" || page === "/expenses") {
      const rows = page==="/income"?filtered.filter(t=>t.type==="income"):page==="/expenses"?filtered.filter(t=>t.type==="expense"):filtered;
      return <section className="panel">{cardTitle(page==="/transactions"?"All transactions":info.title,"Search, filter and manage your activity")}<div className="toolbar"><div className="searchbox"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search transactions..."/></div><select value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option><option>Income</option><option>Expense</option></select><button className="primary-btn" onClick={()=>router.push("/add-transaction")}><Plus size={16}/> Add transaction</button></div>{txTable(rows)}</section>;
    }
    if (page === "/add-transaction") return <section className="panel form-panel">{cardTitle("Transaction details","Enter the information below to record your activity")}<form onSubmit={addTransaction} className="tx-form"><div className="type-switch"><button type="button" className={form.type==="expense"?"active":""} onClick={()=>setForm({...form,type:"expense"})}>Expense</button><button type="button" className={form.type==="income"?"active":""} onClick={()=>setForm({...form,type:"income"})}>Income</button></div><label>Transaction name<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Grocery shopping"/></label><div className="form-row"><label>Amount<input required min="0.01" step="0.01" type="number" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} placeholder="0.00"/></label><label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{categories.map(c=><option key={c}>{c}</option>)}</select></label></div><div className="form-row"><label>Date<input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label><label>Account<select value={form.account} onChange={e=>setForm({...form,account:e.target.value})}><option>Main account</option><option>Savings</option><option>Credit card</option><option>Cash wallet</option></select></label></div><div className="form-actions"><button type="button" className="secondary-btn" onClick={()=>router.push("/transactions")}>Cancel</button><button className="primary-btn" disabled={savingTransaction || loadingTransactions}><Plus size={16}/> {savingTransaction ? "Saving..." : "Save transaction"}</button></div></form></section>;
    if (page === "/categories") return <div className="category-grid">{categories.map((c,i)=><div className="category-card" key={c}><span className="category-dot" style={{background:categoryColors[i%6]}}/><div><b>{c}</b><small>{transactions.filter(t=>t.category===c).length} transactions</small></div><span className="category-total">{money(transactions.filter(t=>t.category===c).reduce((s,t)=>s+t.amount,0))}</span></div>)}</div>;
    if (page === "/budgets" || page === "/budget-details") return <><div className="stats-grid">{stat("Monthly budget","$3,500","Set for November","purple",<Wallet size={18}/>)}{stat("Spent so far",money(expenses),"On track","orange",<Activity size={18}/>)}{stat("Remaining",money(Math.max(3500-expenses,0)),"Available to spend","green",<PiggyBank size={18}/>)}{stat("Budget used",Math.round(expenses/3500*100)+"%","This month","blue",<TrendingUp size={18}/>)}</div><section className="panel">{cardTitle("Category budgets","Track your spending against each limit")}<div className="budget-list">{[{n:"Housing",v:1250,l:1400},{n:"Groceries",v:486,l:600},{n:"Food",v:210,l:300},{n:"Transport",v:145,l:250},{n:"Entertainment",v:95,l:150},{n:"Shopping",v:180,l:300}].map(b=><div className="budget-row" key={b.n}><div className="budget-label"><b>{b.n}</b><span>{money(b.v)} <small>of {money(b.l)}</small></span></div><div className="progress"><i style={{width:Math.min(b.v/b.l*100,100)+"%"}}/></div></div>)}</div></section></>;
    if (page === "/accounts") return <div className="account-grid">{[{n:"Main account",type:"Checking account",bal:3200,color:"violet",last:"•••• 4829"},{n:"Savings",type:"Savings account",bal:8400,color:"mint",last:"•••• 0931"},{n:"Credit card",type:"Credit card",bal:-460,color:"dark",last:"•••• 7712"}].map(a=><div className={`account-card ${a.color}`} key={a.n}><div className="account-top"><span>{a.type}</span><CreditCard/></div><h3>{a.n}</h3><small>{a.last}</small><div className="account-balance">{money(a.bal)}</div><span className="account-caption">Current balance</span></div>)}</div>;
    if (page === "/recurring") return <section className="panel">{cardTitle("Upcoming recurring payments","A preview of regular monthly commitments")}<div className="recurring-list">{[{n:"Netflix",d:"Nov 28, 2026",a:15.99},{n:"Spotify Premium",d:"Dec 02, 2026",a:10.99},{n:"Internet bill",d:"Dec 05, 2026",a:59.99},{n:"Apartment rent",d:"Dec 01, 2026",a:1250}].map(r=><div className="recurring-item" key={r.n}><span className="recurring-icon"><Repeat/></span><div><b>{r.n}</b><small>Next payment · {r.d}</small></div><strong>{money(r.a)}</strong></div>)}</div></section>;
    if (page === "/goals") return <div className="goal-grid">{[{n:"Emergency fund",target:10000,saved:6800,icon:"🛟"},{n:"New laptop",target:2200,saved:1450,icon:"💻"},{n:"Summer vacation",target:3500,saved:900,icon:"✈️"}].map(g=><div className="panel goal-card" key={g.n}><div className="goal-emoji">{g.icon}</div><h3>{g.n}</h3><p>You're making great progress.</p><div className="goal-amount">{money(g.saved)} <small>of {money(g.target)}</small></div><div className="progress"><i style={{width:g.saved/g.target*100+"%"}}/></div><small>{Math.round(g.saved/g.target*100)}% completed</small></div>)}</div>;
    if (page === "/notifications") return <section className="panel">{cardTitle("Recent notifications","Updates to help you stay on top of your money")}<div className="notification-list">{[{t:"Budget almost reached",d:"You've used 82% of your Groceries budget.",time:"Today, 9:15 AM"},{t:"Salary received",d:"Your salary transaction was recorded.",time:"Yesterday"},{t:"Weekly summary is ready",d:"You spent 12% less than last week. Nice work!",time:"Nov 22, 2026"},{t:"Subscription coming up",d:"Netflix payment is scheduled for November 28.",time:"Nov 21, 2026"}].map(n=><div className="notification" key={n.t}><span className="notification-dot"/><div><b>{n.t}</b><p>{n.d}</p><small>{n.time}</small></div></div>)}</div></section>;
    return <div className="settings-layout"><section className="panel settings-nav"><b>Preferences</b><a className="selected">Profile information</a><a>Appearance</a><a>Currency & region</a><a>Privacy & security</a><a>Notifications</a></section><section className="panel settings-content">{cardTitle("Profile information","Manage your personal details")}<div className="profile-row"><div className="avatar large">AJ</div><div><b>Alex Johnson</b><p>alex.johnson@example.com</p></div><button className="secondary-btn">Change photo</button></div><div className="settings-form"><label>Full name<input defaultValue="Alex Johnson"/></label><label>Email address<input defaultValue="alex.johnson@example.com"/></label><label>Default currency<select defaultValue="USD"><option value="USD">USD — US Dollar</option><option value="INR">INR — Indian Rupee</option><option value="EUR">EUR — Euro</option></select></label><label>Time zone<select defaultValue="America/New_York"><option value="America/New_York">Eastern Time (ET)</option><option value="Asia/Kolkata">India Standard Time (IST)</option></select></label></div><div className="form-actions"><button className="primary-btn" onClick={()=>setToast("Settings saved")}>Save changes</button></div></section></div>;
  };
  return <div className="app-shell"><aside className={`sidebar ${mobileOpen?"open":""}`}><div className="brand"><span className="brand-mark"><Activity size={20}/></span><span>Penny<span className="brand-dot">.</span></span><button className="mobile-close" onClick={()=>setMobileOpen(false)}><X/></button></div><div className="workspace"><div className="workspace-avatar">P</div><div><b>Personal workspace</b><small>Free plan</small></div><ChevronDown size={15}/></div><div className="nav-caption">MENU</div><nav>{nav.map(item=>{const Icon=item.icon;return <Link onClick={()=>setMobileOpen(false)} key={item.href} href={item.href} className={`nav-link ${pathname===item.href?"active":""}`}><Icon size={18}/><span>{item.label}</span>{item.href==="/notifications"&&<i className="nav-badge">2</i>}</Link>})}</nav><div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={18}/></div><b>Need a hand?</b><p>Visit our help center for tips and answers.</p><button onClick={()=>setToast("Help center coming soon")}>Get help <ArrowUpRight size={13}/></button></div><div className="user-profile"><div className="avatar">AJ</div><div><b>Alex Johnson</b><small>alex.johnson@email.com</small></div><MoreIcon/></div></div></aside><main className="main-area"><header className="topbar"><button className="mobile-menu" onClick={()=>setMobileOpen(true)}><Menu/></button><div className="breadcrumb">Workspace <span>/</span> <b>{title.replace(" 👋","")}</b></div><div className="top-actions"><button className="icon-btn"><Search size={18}/></button><button className="icon-btn notification-btn" onClick={()=>router.push("/notifications")}><Bell size={18}/><i/></button><div className="top-avatar">AJ</div></div></header><div className="content"><div className="page-header"><div><div className="eyebrow">{page==="/ "?"OVERVIEW":"PERSONAL FINANCE"}</div><h1>{title}</h1><p>{info.sub}</p></div>{page!=="/add-transaction"&&<button className="primary-btn" onClick={()=>router.push("/add-transaction")}><Plus size={16}/> Add transaction</button>}</div>{apiError && <div className="empty" role="alert">{apiError}</div>}{renderPage()}<footer>© 2026 Penny Finance <span>Made for better money habits <span className="heart">♥</span></span></footer></div></main>{toast&&<div className="toast" onClick={()=>setToast("")}>{toast} <X size={14}/></div>}</div>;
}
function MoreIcon(){return <button className="icon-btn"><ChevronDown size={16}/></button>}
