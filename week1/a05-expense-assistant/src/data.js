const seed = [
  { id: 1, category: "food", amount: 450 },
  { id: 2, category: "travel", amount: 1200 },
  { id: 3, category: "shopping", amount: 2500 },
  { id: 4, category: "food", amount: 800 },
  { id: 5, category: "entertainment", amount: 1500 },
  { id: 6, category: "travel", amount: 600 },
  { id: 7, category: "food", amount: 950 },
  { id: 8, category: "shopping", amount: 3000 },
  { id: 9, category: "utilities", amount: 1800 },
  { id: 10, category: "entertainment", amount: 700 },
];
export const monthlyBudget = 20000;
// In-memory only: resets on restart.
export const expenses = seed.map((e) => ({ ...e }));

export const totalExpenses = (list = expenses) => list.reduce((s, e) => s + e.amount, 0);

export function categoryExpenses(category, list = expenses) {
  const key = String(category).toLowerCase().trim();
  const rows = list.filter((e) => e.category === key);
  if (!rows.length) return { found: false, category: key, message: "No recorded expenses in this category.", knownCategories: [...new Set(list.map((e) => e.category))] };
  return { found: true, category: key, total: totalExpenses(rows), count: rows.length };
}

export function expenseBreakdown(list = expenses) {
  const by = {};
  for (const e of list) by[e.category] = (by[e.category] ?? 0) + e.amount;
  const breakdown = Object.entries(by).map(([category, total]) => ({ category, total })).sort((a, b) => b.total - a.total);
  return { breakdown, highest: breakdown[0] ?? null, total: totalExpenses(list) };
}

export function budgetStatus(proposedAmount = 0, list = expenses, budget = monthlyBudget) {
  const spent = totalExpenses(list);
  const remaining = budget - spent;
  const out = { currency: "INR", budget, spent, remaining };
  if (proposedAmount > 0) {
    const after = remaining - proposedAmount;
    Object.assign(out, { proposedAmount, remainingAfterProposed: after, withinBudget: after >= 0, exceedsBudgetBy: after < 0 ? -after : 0 });
  }
  return out;
}

export function addExpense({ category, amount }, list = expenses) {
  if (typeof category !== "string" || !category.trim()) throw new Error("category must be a non-empty string");
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) throw new Error("amount must be a positive finite number");
  const e = { id: Math.max(0, ...list.map((x) => x.id)) + 1, category: category.toLowerCase().trim(), amount };
  list.push(e);
  return e;
}
