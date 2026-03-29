from fastapi import FastAPI, File, UploadFile

from . import model
from .schemas import InferenceResponse


app = FastAPI(title="EyeQ Inference", version="1.0.0")


@app.post("/predict", response_model=InferenceResponse)
async def predict(image: UploadFile = File(...)) -> InferenceResponse:
    image_bytes = await image.read()
    result = await model.predict(image_bytes)
    return InferenceResponse(**result)


@app.get("/health")
async def health() -> dict:
    return {
        "status": "ok",
        "mode": "mock",
    }
