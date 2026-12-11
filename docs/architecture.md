# System Architecture

```mermaid
flowchart TD
  UI[React Frontend] -->|HTTPS REST + JWT| API[Express Modular Backend]
  API --> AUTH[Auth Middleware / Role Checks]
  AUTH --> SVC[Controllers and Services]
  SVC --> DB[(MongoDB)]
  SVC --> REDIS[(Redis: dashboard cache + rate limits)]
  API -->|Internal HTTP| RAG[FastAPI RAG Service]
  RAG --> VEC[(Pinecone Vector Index)]
  RAG --> LLM[Groq LLM]
```

The Express application is a modular monolith. Authentication, employee management, onboarding tasks, dashboard, and AI proxy are separated into route/controller/service modules. The Python service is isolated because it owns document retrieval and LLM dependencies; this is not a requirement for microservices.

## Request flow
1. React sends a request to Express with a JWT.
2. Authentication middleware validates the token.
3. Role middleware checks whether the user can perform the action.
4. Controller validates request data and invokes a service.
5. Service reads/writes MongoDB and uses Redis where useful.
6. AI questions are forwarded server-to-server to FastAPI. API keys never reach the browser.
