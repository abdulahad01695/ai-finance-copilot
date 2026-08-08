# AI Personal Finance Copilot

Backend for a finance tracker that lets users upload bank statements and uses the Claude API to automatically extract structured transaction data.

## Features
- JWT-based authentication (signup/login)
- Password hashing with bcrypt
- Transaction CRUD with PostgreSQL + Prisma
- File upload (bank statements) via Multer
- AI-powered statement parsing using the Anthropic Claude API

## Tech Stack
- Node.js, Express
- PostgreSQL, Prisma ORM
- JWT, bcrypt
- Multer, Anthropic SDK

## Setup
1. Clone the repo
2. Run `npm install`
3. Copy `.env.example` to `.env` and fill in your own values
4. Run `npx prisma migrate dev`
5. Run `npm run dev`

## API Endpoints
- `POST /signup` — create account
- `POST /login` — get JWT token
- `GET /profile` — get logged-in user (protected)
- `POST /transactions` — create transaction
- `GET /transactions/:id` — get transaction by ID
- `GET /users/:id/transactions` — get all transactions for a user
- `POST /upload` — upload bank statement, auto-parsed by AI (protected)