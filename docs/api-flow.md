# API Flow

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public (employee by default) | Create account |
| POST | `/api/auth/login` | Public | Issue JWT |
| GET | `/api/employees` | HR | List employees |
| POST | `/api/employees` | HR | Create employee profile |
| GET | `/api/tasks` | Authenticated | HR sees all; employee sees own |
| POST | `/api/tasks` | HR | Create task |
| PATCH | `/api/tasks/:id` | HR or owner | Update task status |
| GET | `/api/dashboard/stats` | HR | Cached dashboard totals |
| POST | `/api/ai/chat` | Authenticated | Ask handbook assistant |

## AI flow
React -> Express JWT/rate-limit checks -> FastAPI `/chat` -> embed question -> Pinecone similarity search -> Groq grounded answer -> Express -> React.
