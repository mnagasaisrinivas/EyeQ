from datetime import datetime

from sqlalchemy import Column, DateTime, Float, Integer, String

from .database import Base


class Scan(Base):
    __tablename__ = "scans"

    id = Column(String, primary_key=True)
    patient_name = Column(String, nullable=False)
    patient_id = Column(String, nullable=False, index=True)
    age = Column(Integer, nullable=False)
    gender = Column(String, nullable=False)
    eye_examined = Column(String, nullable=False)
    scan_date = Column(String, nullable=False)
    prediction = Column(String, nullable=False)
    confidence = Column(Float, nullable=False)
    class_breakdown = Column(String, nullable=False)
    oct_image_key = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
