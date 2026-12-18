"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useLifeOS } from "@/lib/store";
import { Badge, Button, Card, Input, Modal, Select } from "@/components/ui/primitives";
import { formatCurrency } from "@/lib/utils";

const PIE_COLORS = ["#6366F1", "#16A34A", "#F59E0B", "#0EA5E9", "#EF4444", "#8B5CF6"];

export default function MoneyPage() {
  const { state, addTransaction, deleteTransaction, contributeSavings } = useLifeOS();
  const [txModal, setTxModal] = useState(false);
  const [filterType, setFilterType] = useState<"all" | "income" | "expense">("all");

  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Groceries");
  const [merchant, setMerchant] = useState("");
  const [account, setAccount] = useState("Checking");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const income = state.transactions.filter((t) => t.type === "income").reduce((a, b) => a + b.amount, 0);
  const expenses = state.transactions.filter((t) => t.type === "expense").reduce((a, b) => a + b.amount, 0);
  const netBalance = income - expenses;
  const savingsRate = income > 0 ? ((income - expenses) / income) * 100 : 0;

  const totalBudget = state.budgets.reduce((a, b) => a + b.limit, 0);
  const budgetUtil = totalBudget > 0 ? Math.min(100, (expenses / totalBudget) * 100) : 0;

  const spendingByCategory = useMemo(() => {
    const map = new Map<string, number>();
    state.transactions
      .filter((t) => t.type === "expense")
      .forEach((t) => map.set(t.category, (map.get(t.category) || 0) + t.amount));
    return Array.from(map.entries()).map(([name, value]) => ({ name, value: Number(value.toFixed(2)) }));
  }, [state.transactions]);

  const comparisonData = [
    { name: "Income", amount: Math.round(income) },
    { name: "Expenses", amount: Math.round(expenses) },
    { name: "Saved", amount: Math.max(0, Math.round(netBalance)) },
  ];

  const visibleTx = state.transactions.filter((t) => filterType === "all" || t.type === filterType);

  const handleAddTx = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!merchant.trim() || !numeric || numeric <= 0) return;
    addTransaction({
      type,
      amount: numeric,
      category,
      merchant: merchant.trim(),
      account,
      date,
    });
    setAmount("");
    setMerchant("");
    setTxModal(false);
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Personal Finance</h2>
          <p className="text-xs text-muted-foreground">Track cashflow, budgets, and savings goals in one place.</p>
        </div>
        <Button size="sm" onClick={() => setTxModal(true)}>
          <Plus className="h-3.5 w-3.5" /> Add transaction
        </Button>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <p className="text-xs text-muted-foreground">Total Balance</p>
          <p className="mt-2 text-xl font-semibold tabular-nums">{formatCurrency(netBalance, state.user.currency)}</p>
        </Card>
        <Card>
          <p className="text-xs text-muted-foreground">Monthly Income</p>
          <p className="mt-2 text-xl font-semibold text-success tabular-nums">{formatCurrency(income, state.user.currency)}</p>
        </Card>
        <Card>
          <p className="text-xs text-muted-foreground">Monthly Expenses</p>
          <p className="mt-2 text-xl font-semibold tabular-nums">{formatCurrency(expenses, state.user.currency)}</p>
        </Card>
        <Card>
          <p className="text-xs text-muted-foreground">Savings Rate</p>
          <p className="mt-2 text-xl font-semibold text-accent tabular-nums">{savingsRate.toFixed(1)}%</p>
        </Card>
        <Card>
          <p className="text-xs text-muted-foreground">Budget Utilization</p>
          <p className="mt-2 text-xl font-semibold tabular-nums">{budgetUtil.toFixed(0)}%</p>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 text-sm font-semibold">Monthly Cashflow Comparison</h3>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="amount" fill="#6366F1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h3 className="mb-4 text-sm font-semibold">Spending by Category</h3>
          <div className="grid items-center gap-4 sm:grid-cols-2">
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={spendingByCategory}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={2}
                  >
                    {spendingByCategory.map((_, index) => (
                      <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: 10,
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 text-xs">
              {spendingByCategory.map((item, i) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span>{item.name}</span>
                  </div>
                  <span className="font-medium tabular-nums">{formatCurrency(item.value, state.user.currency)}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Budgets & Savings Goals */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 text-sm font-semibold">Monthly Budgets</h3>
          <div className="space-y-3.5">
            {state.budgets.map((b) => {
              const spent = state.transactions
                .filter((t) => t.type === "expense" && t.category === b.category)
                .reduce((a, t) => a + t.amount, 0);
              const pct = Math.min(100, Math.round((spent / b.limit) * 100));
              const over = spent > b.limit;
              return (
                <div key={b.id}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium">{b.category}</span>
                    <span className="text-muted-foreground tabular-nums">
                      {formatCurrency(spent, state.user.currency)} / {formatCurrency(b.limit, state.user.currency)}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full transition-all ${over ? "bg-danger" : pct > 80 ? "bg-warning" : "bg-accent"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <h3 className="mb-4 text-sm font-semibold">Savings Goals</h3>
          <div className="space-y-4">
            {state.savingsGoals.map((g) => {
              const pct = Math.min(100, Math.round((g.current / g.target) * 100));
              return (
                <div key={g.id} className="rounded-lg border border-border bg-background/50 p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold">{g.name}</p>
                      <p className="text-[11px] text-muted-foreground tabular-nums">
                        {formatCurrency(g.current, state.user.currency)} of {formatCurrency(g.target, state.user.currency)} ({pct}%)
                      </p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => contributeSavings(g.id, 250)}>
                      +$250
                    </Button>
                  </div>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-success" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Transaction History */}
      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">Transaction History</h3>
          <div className="inline-flex rounded-lg border border-border bg-background p-0.5 text-xs">
            {(["all", "income", "expense"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilterType(f)}
                className={`rounded-md px-3 py-1 font-medium capitalize ${
                  filterType === f ? "bg-muted text-foreground" : "text-muted-foreground"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border text-muted-foreground">
              <tr>
                <th className="py-2 pr-4 font-medium">Merchant</th>
                <th className="py-2 pr-4 font-medium">Category</th>
                <th className="py-2 pr-4 font-medium">Account</th>
                <th className="py-2 pr-4 font-medium">Date</th>
                <th className="py-2 text-right font-medium">Amount</th>
                <th className="py-2 pl-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visibleTx.map((tx) => (
                <tr key={tx.id}>
                  <td className="py-3 pr-4 font-medium">{tx.merchant}</td>
                  <td className="py-3 pr-4"><Badge>{tx.category}</Badge></td>
                  <td className="py-3 pr-4 text-muted-foreground">{tx.account}</td>
                  <td className="py-3 pr-4 text-muted-foreground tabular-nums">{tx.date}</td>
                  <td className={`py-3 text-right font-medium tabular-nums ${tx.type === "income" ? "text-success" : ""}`}>
                    {tx.type === "income" ? "+" : "-"}
                    {formatCurrency(tx.amount, state.user.currency)}
                  </td>
                  <td className="py-3 pl-3 text-right">
                    <button
                      onClick={() => deleteTransaction(tx.id)}
                      className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-danger"
                      aria-label="Delete transaction"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={txModal} onClose={() => setTxModal(false)} title="Record Transaction">
        <form onSubmit={handleAddTx} className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {(["expense", "income"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`rounded-lg border py-2 text-xs font-medium capitalize ${
                  type === t ? "border-accent bg-accent/10 text-accent" : "border-border"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <Input placeholder="Merchant / source" value={merchant} onChange={(e) => setMerchant(e.target.value)} required />
          <div className="grid grid-cols-2 gap-3">
            <Input type="number" step="0.01" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} required />
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Select value={category} onChange={(e) => setCategory(e.target.value)}>
              {["Groceries", "Dining", "Housing", "Software", "Travel", "Utilities", "Health", "Salary", "Freelance"].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
            <Input placeholder="Account" value={account} onChange={(e) => setAccount(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setTxModal(false)}>Cancel</Button>
            <Button type="submit">Save transaction</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
