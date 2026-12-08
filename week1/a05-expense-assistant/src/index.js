import "dotenv/config";
import express from "express";
import { createAgent, tool } from "langchain";
import { ChatGoogle } from "@langchain/google";
import { z } from "zod";
import { totalExpenses, categoryExpenses, expenseBreakdown, budgetStatus, addExpense, expenses } from "./data.js";

const logged = (name, fn) => async (args) => {
  console.log(`[tool] ${name}`, JSON.stringify(args));
  return JSON.stringify(fn(args));
};

const getTotal = tool(logged("get_total_expenses", () => ({ currency: "INR", total: totalExpenses() })), {
  name: "get_total_expenses",
  description: "Total amount spent this month across all categories (INR).",
  schema: z.object({}),
});
const getCategory = tool(logged("get_category_expenses", ({ category }) => categoryExpenses(category)), {
  name: "get_category_expenses",
  description: "Total spent in one category (e.g. food, travel). Returns found=false if the category has no records.",
  schema: z.object({ category: z.string().describe("Expense category name, e.g. 'food'") }),
});
const getBreakdown = tool(logged("get_expense_breakdown", () => expenseBreakdown()), {
  name: "get_expense_breakdown",
  description: "Spending grouped by category, sorted highest first, including the highest category. Use for 'where am I spending most' and for saving suggestions.",
  schema: z.object({}),
});
const getBudget = tool(logged("get_budget_status", ({ proposedAmount }) => budgetStatus(proposedAmount ?? 0)), {
  name: "get_budget_status",
  description: "Monthly budget, total spent and remaining balance. Pass proposedAmount (INR) to check whether a planned purchase fits; the tool computes the exact result.",
  schema: z.object({ proposedAmount: z.number().positive().optional().describe("Optional planned extra spend in INR") }),
});

// Bonus: write tool. Authorization is enforced in application code (per-request flag),
// not by prompt instructions.
function makeAddExpenseTool(authorized) {
  return tool(
    logged("add_expense", (args) => {
      if (!authorized) return { added: false, error: "Not authorized: the user did not explicitly request adding an expense via authorizeWrite." };
      try { return { added: true, expense: addExpense(args), note: "In-memory only; resets on restart." }; }
      catch (e) { return { added: false, error: e.message }; }
    }),
    {
      name: "add_expense",
      description: "Record a new expense. Only works if the user explicitly asked to add it. Amount must be positive.",
      schema: z.object({ category: z.string(), amount: z.number().positive() }),
    },
  );
}

const llm = new ChatGoogle({ model: process.env.GEMINI_MODEL, temperature: 0.1 });

const SYSTEM_PROMPT = `You are a personal expense assistant. All amounts are INR for one simulated month.
- Every financial figure must come from tool results. Never do arithmetic yourself beyond reading tool values; use get_budget_status with proposedAmount for "can I spend X" questions.
- Combined questions need multiple tool calls; call all the tools you need.
- If a category is not found, say there are no recorded expenses for it; do not guess.
- Clearly separate calculated facts from discretionary advice. Advice must reference the actual breakdown (e.g. the highest categories).
- Only call add_expense if the user explicitly asks to add an expense; mention changes reset on restart.
Reply in concise plain text.`;

const baseTools = [getTotal, getCategory, getBreakdown, getBudget];
const agentFor = (authorized) => createAgent({ model: llm, tools: [...baseTools, makeAddExpenseTool(authorized)], systemPrompt: SYSTEM_PROMPT });
const readAgent = agentFor(false);

export function finalText(messages) {
  const last = [...(messages ?? [])].reverse().find((m) => (m._getType?.() ?? m.type) === "ai" && !m.tool_calls?.length);
  const c = last?.content;
  if (typeof c === "string") return c.trim();
  if (Array.isArray(c)) return c.map((p) => (typeof p === "string" ? p : p?.type === "text" ? p.text : "")).join("").trim();
  return "";
}

export const app = express();
app.use(express.json());

app.post("/expenses/chat", async (req, res) => {
  const { prompt, authorizeWrite } = req.body ?? {};
  if (typeof prompt !== "string" || !prompt.trim()) return res.status(400).json({ error: "prompt must be a non-empty string" });
  if (authorizeWrite !== undefined && typeof authorizeWrite !== "boolean") return res.status(400).json({ error: "authorizeWrite must be a boolean" });
  try {
    const agent = authorizeWrite === true ? agentFor(true) : readAgent;
    const result = await agent.invoke({ messages: [{ role: "user", content: prompt.trim() }] });
    const text = finalText(result.messages);
    if (!text) return res.status(502).json({ error: "Upstream AI returned an empty answer" });
    res.json({ response: text });
  } catch (err) {
    console.error("Agent failed:", err.message);
    res.status(502).json({ error: "Upstream AI call failed" });
  }
});

app.use((err, _req, res, _next) => res.status(400).json({ error: "Invalid JSON body" }));

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`Expense assistant on :${port} (${expenses.length} seeded expenses)`));
}
