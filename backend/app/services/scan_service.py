import json
from urllib.parse import quote
from uuid import uuid4

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from ..models import Scan
from ..schemas import PaginatedScans, ScanCreate, ScanListItem, ScanResponse
from ..storage import storage
from .inference_client import run_inference


async def create_scan(
    db: AsyncSession,
    form_data: ScanCreate,
    image_bytes: bytes,
    original_filename: str,
    content_type: str = "image/jpeg",
) -> ScanResponse:
    scan_id = str(uuid4())
    safe_name = original_filename or "scan.jpg"
    object_key = f"scans/{scan_id}/{safe_name}"

    storage.upload(image_bytes, object_key, content_type=content_type)
    result = await run_inference(image_bytes)

    scan = Scan(
        id=scan_id,
        patient_name=form_data.patient_name,
        patient_id=form_data.patient_id,
        age=form_data.age,
        gender=form_data.gender,
        eye_examined=form_data.eye_examined,
        scan_date=form_data.scan_date,
        prediction=result["prediction"],
        confidence=result["confidence"],
        class_breakdown=json.dumps(result["class_breakdown"]),
        oct_image_key=object_key,
    )

    db.add(scan)
    await db.commit()
    await db.refresh(scan)

    return _to_response(scan)


async def list_scans(
    db: AsyncSession,
    page: int = 1,
    page_size: int = 20,
    prediction: str | None = None,
) -> PaginatedScans:
    page = max(1, page)
    page_size = max(1, min(page_size, 100))

    count_stmt = select(func.count()).select_from(Scan)
    data_stmt = select(Scan)

    if prediction:
        count_stmt = count_stmt.where(Scan.prediction == prediction)
        data_stmt = data_stmt.where(Scan.prediction == prediction)

    total = (await db.execute(count_stmt)).scalar_one()

    data_stmt = (
        data_stmt.order_by(Scan.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    rows = (await db.execute(data_stmt)).scalars().all()

    items = [_to_list_item(scan) for scan in rows]

    return PaginatedScans(items=items, total=total, page=page, page_size=page_size)


async def get_scan(db: AsyncSession, scan_id: str) -> ScanResponse | None:
    scan = await db.get(Scan, scan_id)
    if not scan:
        return None
    return _to_response(scan)


async def delete_scan(db: AsyncSession, scan_id: str) -> bool:
    scan = await db.get(Scan, scan_id)
    if not scan:
        return False

    await db.delete(scan)
    await db.commit()

    try:
        storage.delete(scan.oct_image_key)
    except Exception:
        pass

    return True


async def get_patient_scans(db: AsyncSession, patient_id: str) -> list[ScanListItem]:
    stmt = (
        select(Scan)
        .where(Scan.patient_id == patient_id)
        .order_by(Scan.created_at.desc())
    )
    rows = (await db.execute(stmt)).scalars().all()
    return [_to_list_item(scan) for scan in rows]


def _to_response(scan: Scan) -> ScanResponse:
    return ScanResponse(
        id=scan.id,
        patient_name=scan.patient_name,
        patient_id=scan.patient_id,
        age=scan.age,
        gender=scan.gender,
        eye_examined=scan.eye_examined,
        scan_date=scan.scan_date,
        prediction=scan.prediction,
        confidence=scan.confidence,
        class_breakdown=json.loads(scan.class_breakdown),
        oct_image_url=_public_image_url(scan.oct_image_key),
        created_at=scan.created_at,
    )


def _to_list_item(scan: Scan) -> ScanListItem:
    return ScanListItem(
        id=scan.id,
        patient_name=scan.patient_name,
        patient_id=scan.patient_id,
        age=scan.age,
        gender=scan.gender,
        eye_examined=scan.eye_examined,
        scan_date=scan.scan_date,
        prediction=scan.prediction,
        confidence=scan.confidence,
        class_breakdown=json.loads(scan.class_breakdown),
        oct_image_url=_public_image_url(scan.oct_image_key),
        created_at=scan.created_at,
    )


def _public_image_url(object_key: str) -> str:
    safe_key = quote(object_key)
    return f"http://localhost:9000/{storage.bucket}/{safe_key}"
