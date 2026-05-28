# Tax Calculator

A small Node.js tax calculator built from scratch for the final project workflow.

## What is included

- Browser UI
- JSON API
- Unit tests with Node's built-in test runner
- Dockerfile for containerization
- Tekton pipeline scaffold for test and image build steps
- Planning docs for the epic and user stories

## Run locally

```bash
node server.js
```

Open:

```text
http://localhost:3000
```

## Test

```bash
node --test tests/taxCalculator.test.js
```

## Docker

```bash
docker build -t tax-calculator .
docker run -p 3000:3000 tax-calculator
```

## API

- `GET /api/health`
- `GET /api/calculate?income=75000&status=single&deductions=13000&credits=500`
- `POST /api/calculate`

Example payload:

```json
{
  "income": 75000,
  "status": "single",
  "deductions": 13000,
  "credits": 500
}
```
