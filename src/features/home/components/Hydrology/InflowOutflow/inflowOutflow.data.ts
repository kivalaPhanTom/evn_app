import type { FlowPoint } from '@/core/redux/domains/hydrology/inflow-outflow.utils'
import { getHourlyPointTime } from '../hydrologyPeriod'

function indexThroughHour(points: FlowPoint[] | undefined, currentHour: number) {
  const byTime = new Map<number, FlowPoint>()
  for (const point of Array.isArray(points) ? points : []) {
    const time = getHourlyPointTime(point?.label)
    if (time !== null && Math.floor(time / 3600) <= currentHour) {
      byTime.set(time, point)
    }
  }
  return byTime
}

export function prepareInflowOutflowChart(
  qIn: FlowPoint[] | undefined,
  qOut: FlowPoint[] | undefined,
  currentHour: number,
) {
  const inflowByTime = indexThroughHour(qIn, currentHour)
  const outflowByTime = indexThroughHour(qOut, currentHour)
  const slots = Array.from(new Set([...inflowByTime.keys(), ...outflowByTime.keys()]))
    .sort((first, second) => first - second)
    .map((time) => ({ time, inflow: inflowByTime.get(time), outflow: outflowByTime.get(time) }))
  const measured = slots.filter(({ inflow, outflow }) => inflow?.value != null || outflow?.value != null)
  if (measured.length === 0) return { inflowData: [], outflowData: [], inflowCount: 0, outflowCount: 0 }

  const firstTime = measured[0].time
  const lastTime = measured[measured.length - 1].time
  // Cùng trục giờ cho hai chuỗi, kể cả khi một bên thiếu số liệu ở giữa.
  const visibleSlots = slots.filter(({ time }) => time >= firstTime && time <= lastTime)
  const inflowCount = measured.filter(({ inflow }) => inflow?.value != null).length
  const outflowCount = measured.filter(({ outflow }) => outflow?.value != null).length

  const inflowData = inflowCount > 0
    ? visibleSlots.map(({ inflow, outflow }) => ({
        label: inflow?.label ?? outflow?.label ?? '',
        value: inflow?.value ?? null,
      }))
    : []
  const outflowData = outflowCount > 0
    ? visibleSlots.map(({ inflow, outflow }) => ({
        label: inflow?.label ?? outflow?.label ?? '',
        value: outflow?.value ?? null,
      }))
    : []
  return { inflowData, outflowData, inflowCount, outflowCount }
}
