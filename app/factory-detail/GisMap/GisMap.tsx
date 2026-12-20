import React, { useEffect, useMemo, useRef } from 'react'
import { useAppDispatch, useAppSelector } from '@/core/redux/hooks'
import { RootState } from '@/core/redux/store'
import {
  getGisUrl,
  resetGisState,
} from '@/core/redux/domains/gis'
import UriWebView from '@/components/UriWebView'
import SectionContainer from '@/components/ui/SectionContainer/SectionContainer.component'
import GisMapSkeleton from './GisMapSkeleton'
import { px } from '@/core/utils/scale'

interface GisMapProps {
  currentPlantId: string
}

/**
 * Hiển thị bản đồ cho nhà máy:
 *  - Gọi API /api/API/v2/get_Gis?currentPlantId=<id>
 *  - Có URL → render WebView (giống pattern bản đồ công ty)
 *  - Loading → skeleton placeholder
 *  - 404 / lỗi → render null (ẩn hoàn toàn chức năng bản đồ, không chiếm layout)
 */
function GisMap({ currentPlantId }: GisMapProps) {
  const dispatch = useAppDispatch()
  const { url, isLoading, notFound, fetchedFor } = useAppSelector(
    (state: RootState) => state.gisSlice,
  )

  // Track plantId hiện tại để tránh race condition khi user đổi nhà máy nhanh
  const latestPlantIdRef = useRef(currentPlantId)
  useEffect(() => {
    latestPlantIdRef.current = currentPlantId
  }, [currentPlantId])

  useEffect(() => {
    if (!currentPlantId) return
    // Reset state để tránh hiển thị URL của nhà máy trước đó trong lúc fetch
    dispatch(resetGisState())
    dispatch(getGisUrl({ currentPlantId }))
  }, [currentPlantId, dispatch])

  // URL phải khớp plantId đang hiển thị — nếu không thì bỏ qua (đang fetch cho plant khác)
  const safeUrl = useMemo(() => {
    if (!url) return null
    if (fetchedFor && fetchedFor !== currentPlantId) return null
    return url
  }, [url, fetchedFor, currentPlantId])

  // Ẩn hoàn toàn nếu nhà máy không có bản đồ (404 / lỗi)
  if (notFound && fetchedFor === currentPlantId) {
    return null
  }

  // Skeleton khi đang loading hoặc khi state không thuộc plant hiện tại
  if (isLoading || !safeUrl) {
    return <GisMapSkeleton />
  }

  return (
    <SectionContainer title="Bản đồ nhà máy">
      <UriWebView
        uri={safeUrl}
        headers={{ 'Accept-Language': 'vi-VN,vi;q=0.9' }}
        style={{ flex: 1, height: 400, marginBottom: px.v(20) }}
      />
    </SectionContainer>
  )
}

export default React.memo(GisMap)
