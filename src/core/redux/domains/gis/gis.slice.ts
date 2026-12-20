import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface GisState {
  /** URL bản đồ trả về từ API (chỉ có khi status=200 và có URL hợp lệ) */
  url: string | null
  /** true khi đang gọi API */
  isLoading: boolean
  /** true khi API đã xác nhận nhà máy không có bản đồ (404 / 200 rỗng / lỗi mạng) */
  notFound: boolean
  /** plantId mà state hiện tại thuộc về — dùng để guard khi đổi nhà máy */
  fetchedFor: string | null
}

const initialState: GisState = {
  url: null,
  isLoading: false,
  notFound: false,
  fetchedFor: null,
}

const gisSlice = createSlice({
  name: 'gis',
  initialState,
  reducers: {
    setGisLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload
    },
    setGisUrl: (
      state,
      action: PayloadAction<{ url: string; plantId: string }>,
    ) => {
      state.url = action.payload.url
      state.notFound = false
      state.fetchedFor = action.payload.plantId
    },
    setGisNotFound: (state, action: PayloadAction<{ plantId: string }>) => {
      state.url = null
      state.notFound = true
      state.fetchedFor = action.payload.plantId
    },
    resetGis: (state) => {
      state.url = null
      state.isLoading = false
      state.notFound = false
      state.fetchedFor = null
    },
  },
})

export const { setGisLoading, setGisUrl, setGisNotFound, resetGis } =
  gisSlice.actions
export default gisSlice.reducer
