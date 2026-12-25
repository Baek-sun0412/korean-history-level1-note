/** Validates an external URL and only allows http/https protocols. */
export function sanitizeExternalUrl(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString()
    }
    return null
  } catch {
    return null
  }
}

export function isValidOptionalUrl(raw: string): boolean {
  if (!raw.trim()) return true
  return sanitizeExternalUrl(raw) !== null
}

export function getDisplayHost(raw: string): string {
  const safe = sanitizeExternalUrl(raw)
  if (!safe) return raw
  try {
    return new URL(safe).hostname.replace(/^www\./, '')
  } catch {
    return raw
  }
}
