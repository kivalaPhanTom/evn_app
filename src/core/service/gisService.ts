import { api } from './api.service'
import { prefix_api_v2 } from '../constants/vars'

/**
 * API: GET /api/API/v2/get_Gis?currentPlantId=<id>
 * Trả về: bare URL string của bản đồ (vd. "https://...")
 * Nếu nhà máy không có bản đồ → 404 Not Found.
 */
export const servicePattern = {
  getGis: `${prefix_api_v2}/get_Gis`,
}

/**
 * Gọi API lấy URL bản đồ cho nhà máy.
 * - Resolve về `{ url: string }` khi server trả 200 với chuỗi URL.
 * - Resolve về `{ url: null, status: 404 }` khi server trả 404 Not Found.
 * - Resolve về `{ url: null, status: <code> }` với các mã lỗi 4xx khác.
 * - Reject với network/timeout error (do axios interceptor ném ra).
 *
 * Mọi lỗi HTTP 4xx được xử lý tại đây (không reject Promise) để caller
 * chỉ cần phân biệt được: có URL hay không.
 */
export type GetGisResult =
  | { url: string; status: 200 }
  | { url: null; status: number }

export async function getGisApi(currentPlantId: string): Promise<GetGisResult> {
  if (!currentPlantId || !String(currentPlantId).trim()) {
    throw new Error('INVALID_PARAM: currentPlantId không hợp lệ')
  }

  try {
    const res = await api.get<string>(servicePattern.getGis, {
      params: { currentPlantId },
      // Tránh axios ném lỗi cho 4xx — ta muốn tự xử lý tại đây.
      validateStatus: (status) => status >= 200 && status < 500,
    })

    if (res.status === 200) {
      // Backend trả bare string; axios sẽ parse JSON nếu Content-Type là application/json.
      // Phòng trường hợp backend đổi sang trả object { url: "..." } hoặc { gisUrl: "..." }.
      const raw = res.data
      const url =
        typeof raw === 'string'
          ? raw
          : (raw as any)?.url ?? (raw as any)?.gisUrl ?? null

      if (typeof url === 'string' && url.trim().length > 0) {
        return { url, status: 200 }
      }
      // 200 nhưng không có URL hợp lệ → coi như không có bản đồ.
      return { url: null, status: 200 }
    }

    // 4xx (chủ yếu là 404) → không có bản đồ cho nhà máy này.
    return { url: null, status: res.status }
  } catch (error) {
    // Network / timeout / 5xx (vì validateStatus chỉ chấp nhận <500).
    // Ném lên để saga tự log + xử lý như "không có bản đồ".
    throw error
  }
}

export const Service = { getGisApi }
