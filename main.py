from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
from PIL import Image
import io

app = FastAPI()

# Allow frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # change this to your frontend URL for production
    allow_methods=["*"],
    allow_headers=["*"],
)

# Test endpoint
@app.get("/")
def read_root():
    return {"message": "Hello, BookScanner API is running!"}

# Data model for recommendation request
class RecommendRequest(BaseModel):
    preferences: str
    candidates: List[dict]

# Scan image endpoint
@app.post("/api/scan-image")
async def scan_image(file: UploadFile = File(...)):
    try:
        # Open image for processing (you can add actual logic here)
        image_bytes = await file.read()
        img = Image.open(io.BytesIO(image_bytes))

        # Dummy candidate response
        candidates = [
            {"title": "Book 1", "author": "Author A"},
            {"title": "Book 2", "author": "Author B"},
        ]
        return {"candidates": candidates}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Recommendation endpoint
@app.post("/api/recommend")
async def recommend(data: RecommendRequest):
    # Dummy recommendation logic: just repeat candidates with a reason
    recommendations = []
    for c in data.candidates:
        recommendations.append({
            "title": c.get("title"),
            "reason": f"Matches your preferences: {data.preferences}"
        })
    return {"recommendations": recommendations}
