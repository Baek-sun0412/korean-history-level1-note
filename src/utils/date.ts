const MS_PER_DAY = 24 * 60 * 60 * 1000

/** Returns today's calendar date string (YYYY-MM-DD) in Asia/Seoul. */
export function getTodayKstString(): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
  return formatter.format(new Date())
}

/** Returns YYYYMMDD compact stamp in Asia/Seoul for filenames. */
export function getCompactDateKst(): string {
  return getTodayKstString().replaceAll('-', '')
}

function parseDateParts(dateStr: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim())
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const utc = new Date(Date.UTC(year, month - 1, day))
  if (
    utc.getUTCFullYear() !== year ||
    utc.getUTCMonth() !== month - 1 ||
    utc.getUTCDate() !== day
  ) {
    return null
  }
  return utc
}

export interface DDayInfo {
  daysRemaining: number
  label: string
  status: 'upcoming' | 'today' | 'passed'
  formattedDate: string
}

export function calculateDDay(targetDateStr: string): DDayInfo {
  const target = parseDateParts(targetDateStr)
  const today = parseDateParts(getTodayKstString())
  if (!target || !today) {
    return {
      daysRemaining: 0,
      label: '날짜 확인',
      status: 'today',
      formattedDate: targetDateStr,
    }
  }
  const diffDays = Math.round((target.getTime() - today.getTime()) / MS_PER_DAY)
  const y = target.getUTCFullYear()
  const m = String(target.getUTCMonth() + 1).padStart(2, '0')
  const d = String(target.getUTCDate()).padStart(2, '0')
  const dayNames = ['일', '월', '화', '수', '목', '금', '토']
  const dayName = dayNames[target.getUTCDay()]

  if (diffDays > 0) {
    return {
      daysRemaining: diffDays,
      label: `D-${diffDays}`,
      status: 'upcoming',
      formattedDate: `${y}.${m}.${d} (${dayName})`,
    }
  }
  if (diffDays === 0) {
    return {
      daysRemaining: 0,
      label: 'D-Day',
      status: 'today',
      formattedDate: `${y}.${m}.${d} (${dayName})`,
    }
  }
  return {
    daysRemaining: diffDays,
    label: `D+${Math.abs(diffDays)}`,
    status: 'passed',
    formattedDate: `${y}.${m}.${d} (${dayName})`,
  }
}

export function formatShortDateTime(iso: string | null): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
}
