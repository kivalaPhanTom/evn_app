export type RegulationType = 'hourly' | 'daily'
export type HydrologyPeriodOption = 'HOURS' | '7_DAYS'

export const HYDROLOGY_PERIOD_OPTIONS: { label: string; value: HydrologyPeriodOption }[] = [
  { label: 'Theo giờ', value: 'HOURS' },
  { label: 'Theo 7 ngày gần nhất', value: '7_DAYS' },
]

export function getDefaultHydrologyPeriod(regulationType?: RegulationType): HydrologyPeriodOption {
  return regulationType === 'daily' ? '7_DAYS' : 'HOURS'
}

export function getHydrologyApiType(option: HydrologyPeriodOption): 'hour' | 'day' {
  return option === '7_DAYS' ? 'day' : 'hour'
}

export function getHourlyPointTime(label: unknown): number | null {
  // API có thể trả nhãn 1h, 01:00, 01:00:00 hoặc số giờ.
  const match = String(label ?? '').trim().match(/^(\d{1,2})(?::([0-5]\d)(?::([0-5]\d))?|\s*h)?$/i)
  if (!match || Number(match[1]) > 24) return null
  const [, hour, minute = '0', second = '0'] = match
  return Number(hour) * 3600 + Number(minute) * 60 + Number(second)
}

export function filterHourlyPoints<T extends { label?: unknown }>(points: T[], currentHour: number): T[] {
  return points.filter((point) => {
    const time = getHourlyPointTime(point?.label)
    return time !== null && Math.floor(time / 3600) <= currentHour
  })
}
