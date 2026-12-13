import { filterHourlyPoints } from '../hydrologyPeriod'

export function prepareChartData(data: any[] | undefined, currentFilterTab: string, currentHour: number) {
  if (!Array.isArray(data)) return []
  if (currentFilterTab !== 'hour') return data

  return filterHourlyPoints(data, currentHour)
}
