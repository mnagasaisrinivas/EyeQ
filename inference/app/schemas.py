from typing import Literal

from pydantic import BaseModel


class ClassProbability(BaseModel):
    label: str
    probability: float


class InferenceResponse(BaseModel):
    prediction: Literal["Normal", "Dry AMD", "Wet AMD"]
    confidence: float
    class_breakdown: list[ClassProbability]
