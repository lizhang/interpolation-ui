export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export async function apiFetch<T>(
  url: string,
  init: RequestInit,
): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${url}`, init)
  } catch (err) {
    console.error('Network error:', err)
    throw new Error('Network error — check your connection and try again.')
  }

  if (!response.ok) {
    let detail = ''
    try {
      const body = await response.json()
      detail = body?.message ?? body?.error ?? JSON.stringify(body)
    } catch {
      detail = await response.text().catch(() => '')
    }
    const msg = `Server error ${response.status}${detail ? `: ${detail}` : ''}`
    console.error(msg)
    throw new ApiError(response.status, msg)
  }

  try {
    return (await response.json()) as T
  } catch (err) {
    console.error('Failed to parse response JSON:', err)
    throw new Error('Unexpected response from server.')
  }
}
