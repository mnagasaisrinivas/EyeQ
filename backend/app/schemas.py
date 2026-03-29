from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class ScanCreate(BaseModel):
    patient_name: str = Field(min_length=2)
    patient_id: str = Field(min_length=3)
    age: int = Field(ge=1, le=120)
    gender: Literal["Male", "Female", "Other"]
    eye_examined: Literal["Left", "Right", "Both"]
    scan_date: str


class ClassProbability(BaseModel):
    label: str
    probability: float


class ScanResponse(BaseModel):
    id: str
    patient_name: str
    patient_id: str
    age: int
    gender: Literal["Male", "Female", "Other"]
    eye_examined: Literal["Left", "Right", "Both"]
    scan_date: str
    prediction: str
    confidence: float
    class_breakdown: list[ClassProbability]
    oct_image_url: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ScanListItem(BaseModel):
    id: str
    patient_name: str
    patient_id: str
    age: int
    gender: Literal["Male", "Female", "Other"]
    eye_examined: Literal["Left", "Right", "Both"]
    scan_date: str
    prediction: str
    confidence: float
    class_breakdown: list[ClassProbability]
    oct_image_url: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class PaginatedScans(BaseModel):
    items: list[ScanListItem]
    total: int
    page: int
    page_size: int
