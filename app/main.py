
import os
from pathlib import Path
import httpx
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"

app = FastAPI(title="ONE HUB AI", version="1.0.0")
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=12000)
    history: list[dict] = Field(default_factory=list)

@app.get("/")
async def home():
    return FileResponse(STATIC_DIR / "index.html")

@app.get("/api/health")
async def health():
    return {
        "status": "ok",
        "app": "ONE HUB AI",
        "ai_configured": bool(os.getenv("GEMINI_API_KEY"))
    }

@app.post("/api/chat")
async def chat(req: ChatRequest):
    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        return {
            "mode": "demo",
            "reply": "Welcome to ONE HUB AI! Demo mode is active. Add a Gemini API key on the server to enable live AI responses. Your message: " + req.message[:700]
        }

    conversation = []
    for item in req.history[-10:]:
        role = item.get("role")
        content = str(item.get("content", ""))[:3000]
        if role in ("user", "assistant") and content:
            conversation.append(f"{role.upper()}: {content}")

    prompt = (
        "You are ONE HUB AI, a helpful general-purpose assistant. "
        "Reply in the user's language.\n\n"
        + "\n".join(conversation)
        + f"\nUSER: {req.message}\nASSISTANT:"
    )

    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        "gemini-2.5-flash:generateContent?key=" + api_key
    )

    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.7,
            "maxOutputTokens": 1200
        }
    }

    try:
        async with httpx.AsyncClient(timeout=45) as client:
            response = await client.post(url, json=payload)

        if response.status_code != 200:
            raise HTTPException(
                status_code=502,
                detail="AI provider error. Check API key and quota."
            )

        data = response.json()
        answer = data["candidates"][0]["content"]["parts"][0]["text"]
        return {"mode": "live", "reply": answer}

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=502,
            detail="Could not reach the AI provider."
        )
