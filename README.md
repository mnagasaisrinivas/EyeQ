# EyeQ

EyeQ is a full-stack AMD scan demo with:

- `frontend/`: React app served by Nginx in Docker
- `backend/`: FastAPI API (SQLite metadata + MinIO storage)
- `inference/`: mock-only FastAPI inference service
- `data/`: SQLite files
- `storage/`: MinIO object data

## One-command startup

1. Create env file:

```bash
cp .env.example .env
```

2. Start everything:

```bash
docker compose up --build
```

This starts frontend (Nginx), API, inference, MinIO, and MinIO bucket setup.

## URLs

- App (Nginx): `http://localhost:5173`
- API: `http://localhost:8000`
- Inference health: `http://localhost:8001/health`
- API health: `http://localhost:8000/api/v1/health`
- MinIO console: `http://localhost:9001` (user/pass: `minioadmin` / `minioadmin`)

## Notes

- Frontend is integrated with backend API (`/api/v1/scans`) and no longer uses frontend mock inference.
- Inference service is mock-only for this deployment.
- Image uploads are stored in MinIO; metadata is stored in SQLite.
