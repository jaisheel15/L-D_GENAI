# 05 Smart Expense Assistant

## Setup
```
npm install
cp .env.example .env   # fill in real keys (never commit .env)
npm start              # http://localhost:${PORT:-3000}
npm test               # offline tests: validation, business logic, tool schemas
```

## Endpoint
`POST /expenses/chat`

Body: `{"prompt","authorizeWrite"?}`. Bonus `add_expense` only works when the request sets `authorizeWrite: true` (enforced in code); data is in memory and resets on restart.

Errors: `400` invalid input (no model call made), `502` upstream AI failure or empty answer. Success: `200 {"response": "..."}`.
Four read-only tools; all arithmetic is JavaScript.
