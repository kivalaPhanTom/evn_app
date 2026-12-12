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

export function filterHourlyPoints<T extends { label?: unknown }>(points: T[], currentHour: number): T[] {
  return points.filter((point) => {
    // API có thể trả nhãn 1h, 01:00, 01:00:00 hoặc số giờ.
    const label = String(point?.label ?? '').trim()
    const match = label.match(/^(\d{1,2})(?::[0-5]\d(?::[0-5]\d)?|\s*h)?$/i)
    if (!match) return false
    const hour = Number(match[1])
    return hour <= 24 && hour <= currentHour
  })
}
