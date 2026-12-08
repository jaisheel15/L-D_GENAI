# 01 Customer Support Assistant

## Setup
```
npm install
cp .env.example .env   # fill in real keys (never commit .env)
npm start              # http://localhost:${PORT:-3000}
npm test               # offline tests: validation, business logic, tool schemas
```

## Endpoint
`POST /support/reply`

Body: `{"customerName","complaint","tone"}`; tone is professional | friendly | apologetic.

Errors: `400` invalid input (no model call made), `502` upstream AI failure or empty answer. Success: `200 {"response": "..."}`.
Native Gemini SDK (`@google/genai`).
