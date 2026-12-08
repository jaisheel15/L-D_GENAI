# 06 Shopping Advisor

## Setup
```
npm install
cp .env.example .env   # fill in real keys (never commit .env)
npm start              # http://localhost:${PORT:-3000}
npm test               # offline tests: validation, business logic, tool schemas
```

## Endpoint
`POST /shopping/chat`

Body: `{"prompt"}`.

Errors: `400` invalid input (no model call made), `502` upstream AI failure or empty answer. Success: `200 {"response": "..."}`.
Tools: search_product, filter_products, check_stock, calculate_bundle_total (bonus) + Tavily.
