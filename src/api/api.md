# API Contract

## GET `/api/stats` — Site Statistics

**Request:** none

**Response:**
```json
{
  "visits": 142,
  "submissions": 38
}
```

**Behavior:**
- Increments the visit counter server-side on each call
- Returns total visit count and total successfully queued jobs across all users
- Submission count is incremented by the backend when POST `/api/jobs` succeeds

---

## POST `/api/uploads` — Create Upload Session

**Request:**
```json
{
  "email": "user@example.com",
  "startFile": { "name": "start.png", "contentType": "image/png", "size": 12345 },
  "endFile":   { "name": "end.png",   "contentType": "image/png", "size": 67890 }
}
```

**Response:**
```json
{
  "uploadId": "upl_123",
  "start": {
    "key": "uploads/upl_123/start.png",
    "upload": {
      "url": "https://bucket.s3.amazonaws.com/",
      "fields": { "...presigned POST fields..." }
    }
  },
  "end": {
    "key": "uploads/upl_123/end.png",
    "upload": {
      "url": "https://bucket.s3.amazonaws.com/",
      "fields": { "...presigned POST fields..." }
    }
  }
}
```

**Behavior:**
- Registers the upload session
- Returns an `uploadId`
- Returns two pre-signed S3 POST payloads for direct browser upload: one for the start frame, one for the end frame

---

## POST `/api/jobs` — Submit Job

**Request:**
```json
{
  "email": "user@example.com",
  "uploadId": "upl_123"
}
```

**Response:**
```json
{
  "jobId": "job_abc",
  "status": "QUEUED"
}
```

**Behavior:**
- Verifies the uploaded files exist in S3 for the given `uploadId`
- Enqueues the FILM processing job
- Returns the queued `jobId`
