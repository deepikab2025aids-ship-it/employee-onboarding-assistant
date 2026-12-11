# Employee Onboarding Assistant

A modular full-stack starter project for managing employee onboarding, with a RAG-powered handbook assistant.

## Stack
- Frontend: React
- Backend: Node.js, Express, MongoDB, JWT, bcrypt
- Cache/rate limiting: Redis
- AI service: Python, FastAPI, Pinecone, Groq
- Tests: Jest, Supertest
- CI: GitHub Actions
- Container: Docker

## Features included
- HR and employee registration/login with hashed passwords and JWT
- Role-protected employee and onboarding-task CRUD APIs
- Redis-backed dashboard cache and AI chat rate limiter (with in-memory fallback for local development)
- AI service endpoint for RAG question answering; Pinecone retrieval and Groq generation
- Friendly AI-unavailable handling
- Jest/Supertest backend tests with AI calls mocked
- Dockerfile, GitHub Actions workflow, architecture/database/API documentation

## Prerequisites
- Node.js 20+
- Python 3.11+
- MongoDB
- Redis (optional locally; backend falls back to in-memory rate limiting if Redis is not configured)
- Groq API key and Pinecone index for live RAG

## Run locally

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
Set `MONGODB_URI`, `JWT_SECRET`, and optionally `REDIS_URL`. Backend defaults to `http://localhost:5000`.

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm start
```
Frontend defaults to `http://localhost:3000`. Set `REACT_APP_API_URL` if your backend URL differs.

### 3. AI service
```bash
cd ai-service
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload --port 8000
```
Set `GROQ_API_KEY`, `PINECONE_API_KEY`, and `PINECONE_INDEX`. The `/health` endpoint works without credentials; `/chat` returns a clear service error if RAG credentials/dependencies are unavailable.

## Demo users
Register users through `/api/auth/register`. The first account can be assigned `hr` using the `role` field for local demo purposes. In a real deployment, HR role assignment must be restricted to a trusted admin process; do not allow public self-registration to grant HR privileges.

## API overview
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/employees` (HR)
- `POST /api/employees` (HR)
- `GET /api/tasks` (authenticated; HR sees all, employees see their own)
- `POST /api/tasks` (HR)
- `PATCH /api/tasks/:id` (HR or task owner, with role checks)
- `GET /api/dashboard/stats` (HR)
- `POST /api/ai/chat` (authenticated; forwards to AI service)

## Tests
```bash
cd backend
npm test
```
The AI route test mocks the external AI service, so CI does not require Groq or Pinecone credentials.

## Docker
```bash
cd backend
docker build -t onboarding-backend .
docker run --env-file .env -p 5000:5000 onboarding-backend
```

## Deployment
- Frontend: deploy `frontend/` to Vercel; configure `REACT_APP_API_URL`.
- Backend: deploy `backend/` to Render using the included Dockerfile; configure environment variables.
- AI service: deploy separately to a Python-capable host and set `AI_SERVICE_URL` in the backend. Add Pinecone/Groq credentials only as server-side environment variables.
- Configure production CORS with the exact frontend origin.

## Environment variable names
See `backend/.env.example`, `frontend/.env.example`, and `ai-service/.env.example`. Never commit real secrets.
