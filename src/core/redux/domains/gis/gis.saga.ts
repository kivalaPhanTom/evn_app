import { all, takeLatest, put, call } from 'redux-saga/effects'
import { getGisUrl, resetGisState } from './gis.actions'
import {
  setGisLoading,
  setGisUrl,
  setGisNotFound,
  resetGis,
} from './gis.slice'
import { Service } from '@/core/service/gisService'
import { catchHandle } from '@/core/utils/utils'

type GetGisResponse = Awaited<ReturnType<typeof Service.getGisApi>>

function* getGisUrlSaga(
  action: ReturnType<typeof getGisUrl>,
): Generator<unknown, void, GetGisResponse> {
  const { currentPlantId } = action.payload
  try {
    // Reset trước khi fetch để chuyển plant sẽ không hiển thị dữ liệu cũ
    yield put(resetGis())
    yield put(setGisLoading(true))

    const res = yield call(Service.getGisApi, currentPlantId)

    if (res.status === 200 && res.url) {
      yield put(setGisUrl({ url: res.url, plantId: currentPlantId }))
    } else {
      // 404 hoặc 200-rỗng → nhà máy này không có bản đồ
      yield put(setGisNotFound({ plantId: currentPlantId }))
    }

    yield put(setGisLoading(false))
  } catch (error) {
    // Lỗi mạng / 5xx — vẫn coi như không có bản đồ để UX không bị block
    yield put(setGisNotFound({ plantId: currentPlantId }))
    yield put(setGisLoading(false))
    catchHandle(error, 'getGisUrlSaga')
  }
}

function* resetGisStateSaga() {
  yield put(resetGis())
}

function* watchGetGisUrl() {
  yield takeLatest(getGisUrl, getGisUrlSaga)
}

function* watchResetGisState() {
  yield takeLatest(resetGisState, resetGisStateSaga)
}

export function* gisSagaList() {
  yield all([watchGetGisUrl(), watchResetGisState()])
}
