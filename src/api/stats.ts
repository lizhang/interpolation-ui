import { apiFetch } from './client'
import type { StatsResponse } from '../types/api'

const STORAGE_KEY = 'app_stats'

function readCache(): StatsResponse {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as StatsResponse
  } catch {}
  return { visits: 0, submissions: 0 }
}

function writeCache(stats: StatsResponse): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats))
  } catch {}
}

/**
 * Fetches stats from the server. On success, syncs localStorage.
 * On failure, falls back to localStorage and increments the local visit count.
 */
export async function loadStats(): Promise<StatsResponse> {
  try {
    const stats = await apiFetch<StatsResponse>('/api/stats', { method: 'GET' })
    writeCache(stats)
    return stats
  } catch (err) {
    console.warn('GET /api/stats unavailable, using localStorage:', err)
    const cached = readCache()
    const local = { ...cached, visits: cached.visits + 1 }
    writeCache(local)
    return local
  }
}

/** Increments the local submission count. Called after a successful job submission. */
export function recordLocalSubmission(): void {
  const cached = readCache()
  writeCache({ ...cached, submissions: cached.submissions + 1 })
}
