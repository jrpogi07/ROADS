/** Small client helper for the ROADS FastAPI adapter. */
const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000").replace(/\/$/, "");

export type DetectionSettings = {
  gpsMode: "auto" | "gpx" | "route";
  route?: string;
  gpxFile?: File;
  gpsOffset?: number;
  confidence?: number;
  minHits?: number;
  frameStride?: number;
};

export async function submitDetection(video: File, settings: DetectionSettings) {
  const body = new FormData();
  body.append("video", video);
  body.append("gps_mode", settings.gpsMode);
  body.append("confidence", String(settings.confidence ?? 0.15));
  body.append("min_hits", String(settings.minHits ?? 5));
  body.append("frame_stride", String(settings.frameStride ?? 1));
  body.append("gps_offset", String(settings.gpsOffset ?? 0));
  if (settings.route) body.append("route", settings.route);
  if (settings.gpxFile) body.append("gpx_file", settings.gpxFile);

  const response = await fetch(`${API_BASE}/api/detection-jobs`, {
    method: "POST",
    body,
  });
  if (!response.ok) throw new Error(await response.text());
  return response.json() as Promise<{ job_id: string; status: string; status_url: string }>;
}

export async function getDetectionJob(jobId: string) {
  const response = await fetch(`${API_BASE}/api/detection-jobs/${jobId}`);
  if (!response.ok) throw new Error(await response.text());
  return response.json();
}

export function artifactUrl(jobId: string, artifact: "annotated_video" | "report" | "csv" | "geojson") {
  return `${API_BASE}/api/detection-jobs/${jobId}/artifacts/${artifact}`;
}
