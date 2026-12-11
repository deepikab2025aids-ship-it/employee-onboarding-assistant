import os
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from dotenv import load_dotenv

load_dotenv()
app = FastAPI(title="Employee Onboarding RAG Service", version="1.0.0")

class ChatRequest(BaseModel):
    question: str = Field(min_length=2, max_length=1000)
    user_id: str

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/chat")
def chat(payload: ChatRequest):
    # Imports are lazy so health checks and CI can run without external AI credentials.
    required = ["GROQ_API_KEY", "PINECONE_API_KEY", "PINECONE_INDEX"]
    if not all(os.getenv(k) for k in required):
        raise HTTPException(status_code=503, detail="RAG service is not configured")
    try:
        from sentence_transformers import SentenceTransformer
        from pinecone import Pinecone
        from groq import Groq

        model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
        vector = model.encode(payload.question).tolist()
        pc = Pinecone(api_key=os.environ["PINECONE_API_KEY"])
        index = pc.Index(os.environ["PINECONE_INDEX"])
        matches = index.query(vector=vector, top_k=5, include_metadata=True)
        contexts = []
        sources = []
        for match in matches.get("matches", []):
            metadata = match.get("metadata") or {}
            if metadata.get("text"):
                contexts.append(metadata["text"])
                sources.append(metadata.get("source", "Uploaded handbook"))
        if not contexts:
            return {"answer": "I couldn't find this information in the uploaded onboarding documents. Please contact HR.", "sources": []}

        prompt = (
            "Answer only using the context below. If the answer is not present, say you cannot find it "
            "in the provided onboarding documents and direct the employee to HR. Do not invent policy.

"
            f"CONTEXT:
{chr(10).join(contexts)}

QUESTION: {payload.question}"
        )
        client = Groq(api_key=os.environ["GROQ_API_KEY"])
        completion = client.chat.completions.create(
            model=os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile"),
            messages=[{"role": "user", "content": prompt}],
            temperature=0.1
        )
        return {"answer": completion.choices[0].message.content, "sources": sorted(set(sources))}
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=503, detail="AI service temporarily unavailable")
