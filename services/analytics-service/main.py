"""CoolAi Analytics Service"""
from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from datetime import datetime
import os

app = FastAPI(title="CoolAi Analytics Service", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    return {
        "success": True,
        "data": {
            "status": "healthy",
            "service": "analytics-service",
            "version": "0.1.0",
        }
    }

@app.post("/events")
async def track_event(request: Request):
    body = await request.json()
    return {
        "success": True,
        "data": {
            "message": "Event tracked",
            "timestamp": datetime.utcnow().isoformat(),
        }
    }

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8005))
    uvicorn.run(app, host="0.0.0.0", port=port)
