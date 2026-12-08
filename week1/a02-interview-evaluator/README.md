# 02 Interview Feedback System

## Setup
```
npm install
cp .env.example .env   # fill in real keys (never commit .env)
npm start              # http://localhost:${PORT:-3000}
npm test               # offline tests: validation, business logic, tool schemas
```

## Endpoint
`POST /interview/evaluate`

Body: `{"topic","difficulty","question","candidateAnswer","referenceAnswer"?}` (reference answer is the bonus).

Errors: `400` invalid input (no model call made), `502` upstream AI failure or empty answer. Success: `200 {"response": "..."}`.
LangChain `ChatGoogle.invoke()`, no agent.
