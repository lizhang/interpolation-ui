import { apiFetch } from './client'
import type { SubmitJobResponse } from '../types/api'

export async function submitJob(
  email: string,
  uploadId: string,
): Promise<SubmitJobResponse> {
  return apiFetch<SubmitJobResponse>('/api/jobs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, uploadId }),
  })
}
