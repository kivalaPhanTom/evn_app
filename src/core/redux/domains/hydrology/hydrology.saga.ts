import { all, takeEvery, takeLatest, put, call } from 'redux-saga/effects'
import type { CallEffect } from 'redux-saga/effects'
import {
  getHydrologyflowChart,
  getInflowOutflow,
  getHydrologyPlantsParam,
  getHydrographicChart,
  getHydrologyPlantsInfo,
  getUpstreamWaterLevel,
  getInflow,
  getOutflow,
  getTurbineflow,
  getPowerStoreInLake,
  getOperateWaterLevel,
  getPowerStoreInLakeFactDetail,
  getUpstreamWaterLevel_2,
  getUpstreamWaterLevel_3,
  getInflow2,
  getInflow3,
  getOutflow2,
  getOutflow3,
  getTurbineflow2,
  getTurbineflow3,
  getHydrologyComparison,
  HydrologyComparisonPayload,
} from './hydrology.actions'
import { Service } from '@/core/service/hydrologyService'
import {
  setInflowOutflow,
  setHydrologyPlantsParam,
  setCurrentHydrologyPlant,
  setHydrologyChart,
  setFlowChartData,
  setHydrologyPlantsInfo,
  setUpStreamWaterLevel,
  setInflow,
  setOutflow,
  setTurbineflow,
  setPowerStoreInLake,
  setOperateWaterLevel,
  setPowerStoreInLakeFactDetail,
  setLoading,
} from './hydrology.slice'
import { catchHandle } from '@/core/utils/utils'
import { combineOutflowSeries, type FlowPoint } from './inflow-outflow.utils'

function* settleComparisonRequest(request: CallEffect, metric: string): Generator {
  try {
    return yield request
  } catch (error) {
    // Một API lỗi không được làm hủy kết quả thành công của ba biểu đồ còn lại.
    catchHandle(error, `getHydrologyComparisonSaga.${metric}`)
    return null
  }
}

function* getHydrologyComparisonSaga(action: ReturnType<typeof getHydrologyComparison>): Generator {
  try {
    const payload: HydrologyComparisonPayload = action.payload
    const requests =
      payload.version === 2
        ? [
            call(
              Service.getUpstreamWaterLevelApi_2,
              payload.currentPlantId,
              payload.currentDate,
              payload.compareDate,
              payload.type,
            ),
            call(
              Service.getInflowApi_2,
              payload.currentPlantId,
              payload.currentDate,
              payload.compareDate,
              payload.type,
            ),
            call(
              Service.getOutflowApi_2,
              payload.currentPlantId,
              payload.currentDate,
              payload.compareDate,
              payload.type,
            ),
            call(
              Service.getTurbineFlowApi_2,
              payload.currentPlantId,
              payload.currentDate,
              payload.compareDate,
              payload.type,
            ),
          ]
        : [
            call(
              Service.getUpstreamWaterLevelApi_3,
              payload.currentPlantId,
              payload.currentFromDate,
              payload.currentToDate,
              payload.compareFromDate,
              payload.compareToDate,
              payload.type,
            ),
            call(
              Service.getInflowApi_3,
              payload.currentPlantId,
              payload.currentFromDate,
              payload.currentToDate,
              payload.compareFromDate,
              payload.compareToDate,
              payload.type,
            ),
            call(
              Service.getOutflowApi_3,
              payload.currentPlantId,
              payload.currentFromDate,
              payload.currentToDate,
              payload.compareFromDate,
              payload.compareToDate,
              payload.type,
            ),
            call(
              Service.getTurbineFlowApi_3,
              payload.currentPlantId,
              payload.currentFromDate,
              payload.currentToDate,
              payload.compareFromDate,
              payload.compareToDate,
              payload.type,
            ),
          ]

    // Chay 4 request song song, sau do day toan bo ket qua vao Redux trong mot lan.
    // Van ghi vao 4 field cu (upstreamWaterLevel, inflow, outflow, turbineflow) de
    // HydrologyDetail va cac component lien quan doc duoc binh thuong.
    const metricNames = ['upstream', 'inflow', 'outflow', 'turbineflow']
    const [upstreamResponse, inflowResponse, outflowResponse, turbineResponse]: any[] = yield all(
      requests.map((request, index) => call(settleComparisonRequest, request, metricNames[index])),
    )
    if (upstreamResponse?.status === 200) yield put(setUpStreamWaterLevel(upstreamResponse.data))
    if (inflowResponse?.status === 200) yield put(setInflow(inflowResponse.data))
    if (outflowResponse?.status === 200) yield put(setOutflow(outflowResponse.data))
    if (turbineResponse?.status === 200) yield put(setTurbineflow(turbineResponse.data))
  } catch (error) {
    catchHandle(error, 'getHydrologyComparisonSaga')
  }
}

function* getHydrographicChartSaga(action: ReturnType<typeof getHydrographicChart>): Generator {
  try {
    yield put(setLoading({ isLoadingHydrologyChart: true }))
    const payload = action.payload as { maHoChua: string; type: string }
    const maHoChua = payload?.maHoChua || ''
    const type = payload?.type || ''
    const res = yield call(Service.getHydrologyGraphicChartApi, maHoChua, type)
    if (res.status === 200) {
      const responseData = res.data
      const responseValues = responseData && typeof responseData === 'object' ? Object.values(responseData) : []
      const nestedResponseValues = responseValues.flatMap((value) =>
        value && typeof value === 'object' && !Array.isArray(value) ? Object.values(value) : [],
      )
      const chartDataCandidates = [
        responseData,
        responseData?.data,
        responseData?.Data,
        responseData?.result,
        responseData?.items,
        responseData?.chartData,
        responseData?.hydrologyCharData,
        responseData?.hydrographicChart,
        responseData?.data?.data,
        ...responseValues,
        ...nestedResponseValues,
      ]
      const chartData = chartDataCandidates.find(Array.isArray) ?? []
      // console.log(
      //   '[hydrographic_chart][response]\n' +
      //     JSON.stringify(
      //       {
      //         maHoChua,
      //         type,
      //         status: res.status,
      //         responseKeys: responseData && typeof responseData === 'object' ? Object.keys(responseData) : [],
      //         data: chartData,
      //       },
      //       null,
      //       2,
      //     ),
      // )
      yield put(setHydrologyChart(chartData))
    }
    yield put(setLoading({ isLoadingHydrologyChart: false }))
  } catch (error) {
    yield put(setLoading({ isLoadingHydrologyChart: false }))
    catchHandle(error, 'getHydrographicChartSaga')
  }
}

function* getHydrologyflowChartApiSaga(action: ReturnType<typeof getHydrologyflowChart>): Generator {
  const payload = action.payload
  const { currentPlantId, date } = payload
  try {
    yield put(setLoading({ isLoadingFlowChart: true }))
    // Xóa dữ liệu hồ/ngày cũ trong lúc tải, tránh giữ số liệu không còn đúng khi API lỗi.
    yield put(setFlowChartData({ flowChart: null, flowChartSummary: null }))
    const res = yield call(Service.getHydrologyFlowApi, currentPlantId, date)
    if (res.status === 200) {
      // Hỗ trợ dữ liệu trực tiếp và response v2 có lớp bọc data/Data/result.
      let responseData = res.data
      for (let depth = 0; depth < 4; depth += 1) {
        if (Array.isArray(responseData) || responseData?.metrics !== undefined || responseData?.summary !== undefined) break
        const nested = responseData?.data ?? responseData?.Data ?? responseData?.result
        if (nested === undefined || nested === responseData) break
        responseData = nested
      }
      // Bản v2 trả danh sách hồ: mỗi phần tử có metrics và summary riêng.
      // Giữ toàn bộ danh sách để component chọn hồ; dữ liệu mặc định là hồ đầu tiên.
      const reservoirs = Array.isArray(responseData) ? responseData : []
      const firstReservoir = Array.isArray(responseData) ? reservoirs[0] : responseData
      if (!firstReservoir?.metrics || !firstReservoir?.summary) {
        throw new Error('INVALID_RESPONSE: FlowDiagram thiếu metrics hoặc summary. Kiểm tra log [FlowDiagram][response].')
      }
      yield put(setFlowChartData({
        flowChart: firstReservoir.metrics,
        flowChartSummary: firstReservoir.summary,
        reservoirs,
      }))
    }
    yield put(setLoading({ isLoadingFlowChart: false }))
  } catch (error) {
    yield put(setLoading({ isLoadingFlowChart: false }))
    catchHandle(error, 'getHydrologyflowChartApiSaga')
  }
}

const normalizeFlowSeries = (series: any): FlowPoint[] => {
  if (!Array.isArray(series)) return []
  return series.map((item) => {
    const rawValue = item?.value ?? item?.Value ?? item?.flow ?? item?.Flow
    const numericValue =
      typeof rawValue === 'number' || (typeof rawValue === 'string' && rawValue.trim() !== '')
        ? Number(rawValue)
        : NaN
    return {
      ...item,
      label: String(
        item?.label ?? item?.Label ?? item?.NgayGio ?? item?.ngayGio ?? item?.date ?? item?.time ?? '',
      ),
      value: Number.isFinite(numericValue) ? numericValue : null,
    }
  })
}

function* getInflowOutflowApiSaga(action: ReturnType<typeof getInflowOutflow>): Generator {
  try {
    yield put(setLoading({ isLoadingInflowOutflow: true }))
    const payload = action.payload as { plantId: string | number; companyId: string; maHoChua?: string }
    const plantId = payload?.plantId ?? ''
    const companyId = payload?.companyId || ''
    const maHoChua = payload?.maHoChua
    const res = yield call(Service.getInflowOutflowApi, plantId, companyId, maHoChua)
    if (res.status === 200) {
      // if (typeof __DEV__ !== 'undefined' && __DEV__) {
      //   console.log('[InflowOutflow][API]', { companyId, plantId, maHoChua, response: res.data })
      // }
      let responseData = res.data
      for (let depth = 0; depth < 4; depth += 1) {
        const nested = responseData?.data ?? responseData?.Data ?? responseData?.result
        if (nested === undefined || nested === responseData) break
        responseData = nested
      }
      const payloadCandidates = [
        responseData,
        responseData?.chartData,
        responseData?.ChartData,
        responseData?.flowData,
        responseData?.FlowData,
      ]
      const flowPayload =
        payloadCandidates.find(
          (candidate) =>
            candidate &&
            typeof candidate === 'object' &&
            (Array.isArray(candidate.qIn) ||
              Array.isArray(candidate.QIn) ||
              Array.isArray(candidate.qOut) ||
              Array.isArray(candidate.QOut) ||
              Array.isArray(candidate.qcm) ||
              Array.isArray(candidate.qxt)),
        ) ?? responseData
      const qOut = normalizeFlowSeries(
        flowPayload?.qOut ?? flowPayload?.QOut ?? flowPayload?.qXa ?? flowPayload?.QXa ?? flowPayload?.outflowData,
      )
      const normalizedData = {
        unit: flowPayload?.unit ?? flowPayload?.Unit ?? '',
        cards: Array.isArray(flowPayload?.cards ?? flowPayload?.Cards)
          ? (flowPayload.cards ?? flowPayload.Cards)
          : [],
        qIn: normalizeFlowSeries(
          flowPayload?.qIn ?? flowPayload?.QIn ?? flowPayload?.qVe ?? flowPayload?.QVe ?? flowPayload?.inflowData,
        ),
        // API mới trả qcm và qxt riêng; tổng hợp Qxả để giữ đúng dữ liệu LineChart đang nhận.
        // Nếu backend đã trả qOut thì ưu tiên chuỗi đó, không tính lại.
        qOut: qOut.length > 0 ? qOut : combineOutflowSeries(
          normalizeFlowSeries(flowPayload?.qcm ?? flowPayload?.Qcm),
          normalizeFlowSeries(flowPayload?.qxt ?? flowPayload?.Qxt),
        ),
      }
      yield put(setInflowOutflow(normalizedData))
    }
    yield put(setLoading({ isLoadingInflowOutflow: false }))
  } catch (error) {
    yield put(setLoading({ isLoadingInflowOutflow: false }))
    catchHandle(error, 'getInflowOutflowApiSaga')
  }
}

function* getUpstreamWaterLevelApiSaga(action: ReturnType<typeof getUpstreamWaterLevel>): Generator {
  try {
    const payload = action.payload as { currentPlantId: string; date: string }
    const currentPlantId = payload?.currentPlantId || ''
    const date = payload?.date || ''
    const res = yield call(Service.getUpstreamWaterLevelApi, currentPlantId, date)
    if (res.status === 200) {
      yield put(setUpStreamWaterLevel(res.data))
    }
  } catch (error) {
    catchHandle(error, 'getUpstreamWaterLevelApiSaga')
  }
}

function* getUpstreamWaterLevel_2ApiSaga(action: ReturnType<typeof getUpstreamWaterLevel_2>): Generator {
  try {
    const payload = action.payload as {
      version: string
      currentPlantId: string
      currentDate: string
      compareDate: string
      type: string
    }
    const currentPlantId = payload?.currentPlantId || ''
    const currentDate = payload?.currentDate || ''
    const compareDate = payload?.compareDate || ''
    const type = payload?.type || ''
    const res = yield call(Service.getUpstreamWaterLevelApi_2, currentPlantId, currentDate, compareDate, type)
    if (res.status === 200) {
      yield put(setUpStreamWaterLevel(res.data))
    }
  } catch (error) {
    catchHandle(error, 'getUpstreamWaterLevel_2ApiSaga')
  }
}

function* getUpstreamWaterLevel_3ApiSaga(action: ReturnType<typeof getUpstreamWaterLevel_3>): Generator {
  try {
    const payload = action.payload as {
      currentPlantId: string
      currentFromDate: string
      currentToDate: string
      compareFromDate: string
      compareToDate: string
      type: string
    }
    const currentPlantId = payload?.currentPlantId || ''
    const currentFromDate = payload?.currentFromDate || ''
    const currentToDate = payload?.currentToDate || ''
    const compareFromDate = payload?.compareFromDate || ''
    const compareToDate = payload?.compareToDate || ''
    const type = payload?.type || ''
    const res = yield call(
      Service.getUpstreamWaterLevelApi_3,
      currentPlantId,
      currentFromDate,
      currentToDate,
      compareFromDate,
      compareToDate,
      type,
    )
    if (res.status === 200) {
      yield put(setUpStreamWaterLevel(res.data))
    }
  } catch (error) {
    catchHandle(error, 'getUpstreamWaterLevel_3ApiSaga')
  }
}

function* getInflowApiSaga(action: ReturnType<typeof getInflow>): Generator {
  try {
    const payload = action.payload as { currentPlantId: string; date: string }
    const currentPlantId = payload?.currentPlantId || ''
    const date = payload?.date || ''
    const res = yield call(Service.getInflowApi, currentPlantId, date)
    if (res.status === 200) {
      yield put(setInflow(res.data))
    }
  } catch (error) {
    catchHandle(error, 'getInflowApiSaga')
  }
}

function* getInflow2ApiSaga(action: ReturnType<typeof getInflow2>): Generator {
  try {
    const payload = action.payload as { currentPlantId: string; currentDate: string; compareDate: string; type: string }
    const currentPlantId = payload?.currentPlantId || ''
    const currentDate = payload?.currentDate || ''
    const compareDate = payload?.compareDate || ''
    const type = payload?.type || ''
    const res = yield call(Service.getInflowApi_2, currentPlantId, currentDate, compareDate, type)
    if (res.status === 200) {
      yield put(setInflow(res.data))
    }
  } catch (error) {
    catchHandle(error, 'getInflow2ApiSaga')
  }
}

function* getInflow3ApiSaga(action: ReturnType<typeof getInflow3>): Generator {
  try {
    const payload = action.payload as {
      currentPlantId: string
      currentFromDate: string
      currentToDate: string
      compareFromDate: string
      compareToDate: string
      type: string
    }
    const currentPlantId = payload?.currentPlantId || ''
    const currentFromDate = payload?.currentFromDate || ''
    const currentToDate = payload?.currentToDate || ''
    const compareFromDate = payload?.compareFromDate || ''
    const compareToDate = payload?.compareToDate || ''
    const type = payload?.type || ''
    const res = yield call(
      Service.getInflowApi_3,
      currentPlantId,
      currentFromDate,
      currentToDate,
      compareFromDate,
      compareToDate,
      type,
    )
    if (res.status === 200) {
      yield put(setInflow(res.data))
    }
  } catch (error) {
    catchHandle(error, 'getInflow3ApiSaga')
  }
}

function* getOutflowApiSaga(action: ReturnType<typeof getOutflow>): Generator {
  try {
    const payload = action.payload as { currentPlantId: string; date: string }
    const currentPlantId = payload?.currentPlantId || ''
    const date = payload?.date || ''
    const res = yield call(Service.getOutflowApi, currentPlantId, date)
    if (res.status === 200) {
      yield put(setOutflow(res.data))
    }
  } catch (error) {
    catchHandle(error, 'getOutflowApiSaga')
  }
}

function* getOutflow2ApiSaga(action: ReturnType<typeof getOutflow2>): Generator {
  try {
    const payload = action.payload as {
      version: string
      currentPlantId: string
      currentDate: string
      compareDate: string
      type: string
    }
    const currentPlantId = payload?.currentPlantId || ''
    const currentDate = payload?.currentDate || ''
    const compareDate = payload?.compareDate || ''
    const type = payload?.type || ''
    const res = yield call(Service.getOutflowApi_2, currentPlantId, currentDate, compareDate, type)
    if (res.status === 200) {
      yield put(setOutflow(res.data))
    }
  } catch (error) {
    catchHandle(error, 'getOutflow2ApiSaga')
  }
}

function* getOutflow3ApiSaga(action: ReturnType<typeof getOutflow3>): Generator {
  try {
    const payload = action.payload as {
      currentPlantId: string
      currentFromDate: string
      currentToDate: string
      compareFromDate: string
      compareToDate: string
      type: string
    }
    const currentPlantId = payload?.currentPlantId || ''
    const currentFromDate = payload?.currentFromDate || ''
    const currentToDate = payload?.currentToDate || ''
    const compareFromDate = payload?.compareFromDate || ''
    const compareToDate = payload?.compareToDate || ''
    const type = payload?.type || ''
    const res = yield call(
      Service.getOutflowApi_3,
      currentPlantId,
      currentFromDate,
      currentToDate,
      compareFromDate,
      compareToDate,
      type,
    )
    if (res.status === 200) {
      yield put(setOutflow(res.data))
    }
  } catch (error) {
    catchHandle(error, 'getOutflow3ApiSaga')
  }
}

function* getTurbineflowApiSaga(action: ReturnType<typeof getTurbineflow>): Generator {
  try {
    const payload = action.payload as { currentPlantId: string; date: string }
    const currentPlantId = payload?.currentPlantId || ''
    const date = payload?.date || ''
    const res = yield call(Service.getTurbineFlowApi, currentPlantId, date)
    if (res.status === 200) {
      yield put(setTurbineflow(res.data))
    }
  } catch (error) {
    catchHandle(error, 'getTurbineflowApiSaga')
  }
}

function* getTurbineflow2ApiSaga(action: ReturnType<typeof getTurbineflow2>): Generator {
  try {
    const payload = action.payload as {
      version: string
      currentPlantId: string
      currentDate: string
      compareDate: string
      type: string
    }
    const currentPlantId = payload?.currentPlantId || ''
    const currentDate = payload?.currentDate || ''
    const compareDate = payload?.compareDate || ''
    const type = payload?.type || ''
    const res = yield call(Service.getTurbineFlowApi_2, currentPlantId, currentDate, compareDate, type)
    if (res.status === 200) {
      yield put(setTurbineflow(res.data))
    }
  } catch (error) {
    catchHandle(error, 'getTurbineflow2ApiSaga')
  }
}

function* getTurbineflow3ApiSaga(action: ReturnType<typeof getTurbineflow3>): Generator {
  try {
    const payload = action.payload as {
      currentPlantId: string
      currentFromDate: string
      currentToDate: string
      compareFromDate: string
      compareToDate: string
      type: string
    }
    const currentPlantId = payload?.currentPlantId || ''
    const currentFromDate = payload?.currentFromDate || ''
    const currentToDate = payload?.currentToDate || ''
    const compareFromDate = payload?.compareFromDate || ''
    const compareToDate = payload?.compareToDate || ''
    const type = payload?.type || ''
    const res = yield call(
      Service.getTurbineFlowApi_3,
      currentPlantId,
      currentFromDate,
      currentToDate,
      compareFromDate,
      compareToDate,
      type,
    )
    if (res.status === 200) {
      yield put(setTurbineflow(res.data))
    }
  } catch (error) {
    catchHandle(error, 'getTurbineflow3ApiSaga')
  }
}

function* getHydrologyChartApi() {
  yield takeLatest(getHydrographicChart, getHydrographicChartSaga)
}

const toNullableNumber = (value: unknown): number | null => {
  if (value === null || value === undefined || value === '') return null
  const numericValue = Number(value)
  return Number.isFinite(numericValue) ? numericValue : null
}

function normalizeHydrologyPlantDetailResponse(responseData: any) {
  let unwrapped = responseData
  for (let depth = 0; depth < 4; depth += 1) {
    const nested = unwrapped?.data ?? unwrapped?.Data ?? unwrapped?.result
    if (nested === undefined || nested === unwrapped) break
    unwrapped = nested
  }
  const collectionCandidates = [
    unwrapped,
    unwrapped?.plantsData,
    unwrapped?.PlantsData,
    unwrapped?.ListHoChua,
    unwrapped?.listHoChua,
  ]
  const collection = collectionCandidates.find(Array.isArray)
  const initialItems = collection ?? (unwrapped && typeof unwrapped === 'object' ? [unwrapped] : [])
  const reservoirItems = initialItems.flatMap((item: any) => {
    const reservoirs = item?.ListHoChua ?? item?.listHoChua
    return Array.isArray(reservoirs) ? reservoirs : [item]
  })
  return {
    plantsData: reservoirItems.map((item: any) => {
      const currentLevel = toNullableNumber(
        item?.currentLevel ?? item?.CurrentLevel ?? item?.mucNuocHienTai ?? item?.MucNuocHienTai,
      )
      const maxLevel = toNullableNumber(item?.maxLevel ?? item?.MaxLevel ?? item?.mucNuocToiDa ?? item?.MucNuocToiDa)
      const referenceLevel = toNullableNumber(
        item?.referenceLevel ?? item?.ReferenceLevel ?? item?.deadLevel ?? item?.mucNuocChet ?? item?.MucNuocChet,
      )
      const previousLevel = toNullableNumber(
        item?.previousLevel ??
          item?.PreviousLevel ??
          item?.samePeriodLastYear ??
          item?.cungKyNamNgoai ??
          item?.CungKyNamNgoai,
      )
      const responsePercent = toNullableNumber(item?.percent ?? item?.Percent)
      const calculatedPercent =
        currentLevel !== null && maxLevel !== null && maxLevel > 0 ? (currentLevel / maxLevel) * 100 : 0

      return {
        ...item,
        currentLevel,
        maxLevel,
        referenceLevel,
        previousLevel,
        percent: responsePercent ?? calculatedPercent,
        name: item?.name ?? item?.plantName ?? item?.TenHoChua ?? item?.tenHoChua ?? '',
        symbol: item?.symbol ?? item?.MaHoChua ?? item?.maHoChua ?? item?.mahochua ?? '',
      }
    }),
  }
}

function* getHydrologyPlantsParamApiSaga(action: ReturnType<typeof getHydrologyPlantsParam>): Generator {
  try {
    const payload = action.payload as { currentPlantId?: string; maHoChua?: string }
    const currentPlantId = payload?.currentPlantId
    const maHoChua = payload?.maHoChua
    if (currentPlantId) {
      yield put(setCurrentHydrologyPlant({ plantsData: [] }))
    }
    const res = yield call(Service.getHydrologyPlantsParamApi, currentPlantId, maHoChua)
    if (res.status === 200 && !currentPlantId) {
      yield put(setHydrologyPlantsParam(res.data))
    } else if (res.status === 200 && currentPlantId) {
      const normalizedData = normalizeHydrologyPlantDetailResponse(res.data)
      yield put(setCurrentHydrologyPlant(normalizedData))
    }
  } catch (error) {
    catchHandle(error, 'getHydrologyPlantsParamApiSaga')
  }
}

function* getHydrologyPlantsInfoApiSaga(action: ReturnType<typeof getHydrologyPlantsInfo>): Generator {
  try {
    const payload = action.payload as { plantId: string; date: string }
    const plantId = payload?.plantId || ''
    const date = payload?.date || ''
    const res = yield call(Service.getHydrologyPlantsInfoApi, plantId, date)
    if (res.status === 200) {
      yield put(setHydrologyPlantsInfo({ PlantsInfoData: res.data.data?.plantsInfoData ?? [] }))
    }
  } catch (error) {
    catchHandle(error, 'getHydrologyPlantsInfoApiSaga')
  }
}

function* getPowerStoreInLakeApiSaga(action: ReturnType<typeof getPowerStoreInLake>): Generator {
  const { companyId } = action.payload
  try {
    yield put(setLoading({ isLoadingPowerStoreInLake: true }))
    const res = yield call(Service.getPowerStoreInLake, companyId)
    if (res.status === 200) {
      const data = res.data.data
      yield put(setPowerStoreInLake(data ? { ...data, companyId } : null))
    }
  } catch (error) {
    yield put(setPowerStoreInLake(null))
    catchHandle(error, 'getPowerStoreInLakeApiSaga')
  } finally {
    yield put(setLoading({ isLoadingPowerStoreInLake: false }))
  }
}

function* getPowerStoreInLakeFactDetailApiSaga(action: ReturnType<typeof getPowerStoreInLakeFactDetail>): Generator {
  try {
    const payload = action.payload
    const currentPlantId = payload?.currentPlantId || ''
    const res = yield call(Service.getPowerStoreInLakeFactDetail, currentPlantId, payload.maHoChua)
    if (res.status === 200) {
      yield put(setPowerStoreInLakeFactDetail(res.data.data ? [res.data.data] : []))
    }
  } catch (error) {
    catchHandle(error, 'getPowerStoreInLakeFactDetailApiSaga')
  }
}

function* getOperateWaterLevelApiSaga(action: ReturnType<typeof getOperateWaterLevel>): Generator {
  try {
    const { currentPlantId, selectedMonth } = action.payload
    const res = yield call(Service.getOperateWaterLevel, currentPlantId, selectedMonth)
    if (res.status === 200) {
      yield put(setOperateWaterLevel({ waterLevelRange: res.data.data?.waterLevelRange ?? [] }))
    }
  } catch (error) {
    catchHandle(error, 'getOperateWaterLevelApiSaga')
  }
}

function* getHydrologyflowChartApi() { yield takeLatest(getHydrologyflowChart, getHydrologyflowChartApiSaga) }
function* getInflowOutflowApi() { yield takeLatest(getInflowOutflow, getInflowOutflowApiSaga) }
function* getPowerStoreInLakeApi() { yield takeLatest(getPowerStoreInLake, getPowerStoreInLakeApiSaga) }
function* getPowerStoreInLakeFactDetailApi() { yield takeLatest(getPowerStoreInLakeFactDetail, getPowerStoreInLakeFactDetailApiSaga) }
function* getHydrologyPlantsParamApi() { yield takeLatest(getHydrologyPlantsParam, getHydrologyPlantsParamApiSaga) }
function* getHydrologyPlantsInfoApi() { yield takeLatest(getHydrologyPlantsInfo, getHydrologyPlantsInfoApiSaga) }
function* getUpstreamWaterLevelApi() { yield takeLatest(getUpstreamWaterLevel, getUpstreamWaterLevelApiSaga) }
function* getUpstreamWaterLevel2Saga() { yield takeLatest(getUpstreamWaterLevel_2, getUpstreamWaterLevel_2ApiSaga) }
function* getUpstreamWaterLevel3Saga() { yield takeLatest(getUpstreamWaterLevel_3, getUpstreamWaterLevel_3ApiSaga) }
function* getInflowApi() { yield takeLatest(getInflow, getInflowApiSaga) }
function* getInflow2Saga() { yield takeLatest(getInflow2, getInflow2ApiSaga) }
function* getInflow3Saga() { yield takeLatest(getInflow3, getInflow3ApiSaga) }
function* getOutflowApi() { yield takeLatest(getOutflow, getOutflowApiSaga) }
function* getOutflow2Saga() { yield takeLatest(getOutflow2, getOutflow2ApiSaga) }
function* getOutflow3Saga() { yield takeLatest(getOutflow3, getOutflow3ApiSaga) }
function* getTurbineflowApi() { yield takeLatest(getTurbineflow, getTurbineflowApiSaga) }
function* getTurbine2Saga() { yield takeLatest(getTurbineflow2, getTurbineflow2ApiSaga) }
function* getTurbine3Saga() { yield takeLatest(getTurbineflow3, getTurbineflow3ApiSaga) }
function* getOperateWaterLevelApi() { yield takeLatest(getOperateWaterLevel, getOperateWaterLevelApiSaga) }

function* getHydrologyComparisonWatcher() {
  // Chi lua chon bo loc moi nhat duoc phep cap nhat 4 bieu do so sanh.
  yield takeLatest(getHydrologyComparison, getHydrologyComparisonSaga)
}

export function* hydrologySagaList() {
  yield all([
    getHydrologyChartApi(),
    getHydrologyflowChartApi(),
    getInflowOutflowApi(),
    getHydrologyPlantsParamApi(),
    getHydrologyPlantsInfoApi(),
    getUpstreamWaterLevelApi(),
    getInflowApi(),
    getOutflowApi(),
    getTurbineflowApi(),
    getPowerStoreInLakeApi(),
    getPowerStoreInLakeFactDetailApi(),
    getOperateWaterLevelApi(),
    getUpstreamWaterLevel2Saga(),
    getUpstreamWaterLevel3Saga(),
    getInflow2Saga(),
    getInflow3Saga(),
    getOutflow2Saga(),
    getOutflow3Saga(),
    getTurbine2Saga(),
    getTurbine3Saga(),
    getHydrologyComparisonWatcher(),
  ])
}
