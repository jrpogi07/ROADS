# ROADS integration starter

This is a thin API adapter intended to sit beside the uploaded original repository. It calls the existing `detect_video.py` engine and keeps the original `app.py`, `detect_video.py`, and `best.pt` in place.

## Intended layout

```text
obstruction-detector-geotagger-main/
├── app.py                    # original Streamlit UI; unchanged
├── detect_video.py           # original detection engine; unchanged
├── best.pt                   # original trained model; unchanged
├── requirements.txt          # original dependencies; unchanged
├── backend/
│   ├── main.py                # new FastAPI adapter
│   └── requirements.txt       # additional API dependencies
└── frontend/
    └── src/lib/roadsApi.ts    # sample frontend API client
```

## Local run

Use Python 3.10–3.12 as recommended by the original README.

From the repository root:

```bash
python -m pip install -r requirements.txt
python -m pip install -r backend/requirements.txt
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

The original dependencies must be installed because the API imports `detect_video.py` and its OpenCV, NumPy, Requests, and Ultralytics dependencies.

## What the adapter does

1. `POST /api/detection-jobs` accepts a video, optional GPX/route source, and the same core settings exposed in the original Streamlit app.
2. It saves the input under `roads_jobs/<job-id>/`.
3. It loads the existing `best.pt` model once.
4. It creates arguments using `detect_video.build_parser()` and calls the original `detect_video.process_video(model, video_path, args, detect_video.DetectionLog())`.
5. `GET /api/detection-jobs/<job-id>` exposes status, progress, and result metrics.
6. The artifact endpoint serves the original engine's MP4, HTML report, CSV, and GeoJSON outputs.

## Important limitations of this starter

- Job status is held in memory. Restarting the API loses the job index. A production deployment needs a database and durable task queue.
- Authentication, government roles, report review/publishing, and public/private data policies are not implemented here.
- Only one detection job runs at a time to avoid concurrent access to the same loaded model.
- GPS modes are `auto`, `gpx`, and `route`. The original detector's automatic GPS metadata/OCR checks are retained. The original engine does not currently expose a true switch to disable all GPS discovery.
- This adapter has not been runtime-tested in this environment because the original ML dependencies are not installed here.
- Do not expose raw footage or generated artifacts to the public portal without authentication, authorization, and a review/privacy process.

## Frontend connection

Set `VITE_API_BASE_URL` in the React frontend environment, for example:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Use `submitDetection()` to upload footage, poll `getDetectionJob(jobId)` for status, and use `artifactUrl()` for result downloads.

For a deployed setup, the frontend origin must be added to `ROADS_FRONTEND_ORIGINS` in the API environment.
