import { apiFetch } from './client'
import type {
  CreateUploadSessionRequest,
  CreateUploadSessionResponse,
  PresignedPost,
} from '../types/api'

export async function createUploadSession(
  req: CreateUploadSessionRequest,
): Promise<CreateUploadSessionResponse> {
  return apiFetch<CreateUploadSessionResponse>('/api/uploads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  })
}

export async function uploadToS3(upload: PresignedPost, file: File): Promise<void> {
  const form = new FormData()
  for (const [key, value] of Object.entries(upload.fields)) {
    form.append(key, value)
  }
  form.append('file', file)

  const response = await fetch(upload.url, { method: 'POST', body: form });
  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    const msg = `S3 upload failed (${response.status})${detail ? `: ${detail}` : ''}`
    console.error(msg)
    throw new Error(msg)
  }
}
