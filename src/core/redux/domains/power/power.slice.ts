import { createSlice } from '@reduxjs/toolkit'
import { plantsLoading } from '../company-plant/company-plant.slice'
interface PowerDetail {
  code: string
  color: string
  name: string
  value: number
}
interface HourlyPowerList {
  value: number
  label: string
}
interface PowerByDays {
  value: number
  date: string
  dayOfWeek: string
}
interface powerOverviewState {
  average: number
  total: number
  unit: string
  detail: PowerDetail[]
  isLoadingOverview: boolean
  isLoadingByHours: boolean
  isLoadingNearCurrentDays: boolean
  isLoadingComparePower: boolean
  activeTabIndex: number
  powerByTime: {
    currentDate: string
    currentPower: number | null
    currentTime: string
    offeredPower: number | null
    unit: string
    HourlyPowerList: HourlyPowerList[]
    offeredPowerList: (number | null)[]
  }
  powerByDays: {
    powerData: PowerByDays[]
  }
  comparePower: {
    Unit: string
    BarChartData: { value: number; label: string }[]
    compareLineChartData: []
    Summary: any
  }
}
const initialState: powerOverviewState = {
  average: 0,
  total: 0,
  unit: '',
  detail: [],
  isLoadingOverview: false,
  isLoadingByHours: false,
  isLoadingNearCurrentDays: false,
  isLoadingComparePower: false,
  activeTabIndex: 0,
  powerByTime: {
    currentDate: '',
    currentPower: null,
    currentTime: '0h',
    offeredPower: null,
    unit: '',
    offeredPowerList: [],
    HourlyPowerList: [],
  },
  powerByDays: {
    powerData: [],
  },
  comparePower: {
    Unit: '',
    BarChartData: [],
    compareLineChartData: [],
    Summary: {
      average: { target: { date: '', value: 0, unit: '' }, compare: { date: '', value: 0, unit: '' } },
      max: { target: { date: '', value: 0, unit: '' }, compare: { date: '', value: 0, unit: '' } },
      min: { target: { date: '', value: 0, unit: '' }, compare: { date: '', value: 0, unit: '' } },
    },
  },
}

const powerSlice = createSlice({
  name: 'powerSlice',
  initialState,
  reducers: {
    setActiveTab: (state, action) => {
      state.activeTabIndex = action.payload
    },
    setPowerOverview: (state, action) => {
      const d = action.payload
      state.average = d?.average ?? 0
      state.total = d?.total ?? 0
      state.unit = d?.unit ?? ''
      state.detail = d?.details ?? d?.detail ?? []
    },
    setPowerByTime: (state, action) => {
      const data = action.payload
      const hourlyPowerList = data?.hourlyPowerList ?? data?.HourlyPowerList
      state.powerByTime = {
        currentDate: data?.currentDate ?? '',
        currentPower: data?.currentPower ?? null,
        currentTime: data?.currentTime ?? '0h',
        offeredPower: data?.offeredPower ?? null,
        unit: data?.unit ?? '',
        HourlyPowerList: Array.isArray(hourlyPowerList) ? hourlyPowerList : [],
        offeredPowerList: Array.isArray(data?.offeredPowerList)
          ? data.offeredPowerList.map((point: number | { value?: number | null } | null) => {
              const value = typeof point === 'number' ? point : point?.value
              return typeof value === 'number' && Number.isFinite(value) ? value : null
            })
          : [],
      }
    },
    setPowerByDays: (state, action) => {
      state.powerByDays.powerData = Array.isArray(action.payload) ? action.payload : []
    },
    setComparePower: (state, action) => {
      state.comparePower = action.payload
    },
    setLoading: (state, action) => {
      return {
        ...state,
        ...action.payload,
      }
    },
  },
  extraReducers: (builder) => {
    builder.addCase(plantsLoading, () => initialState)
  },
})
const { reducer } = powerSlice
export const {
  setActiveTab,
  setPowerOverview,
  setPowerByTime,
  setPowerByDays,
  setComparePower,
  setLoading,
} = powerSlice.actions
export default reducer
