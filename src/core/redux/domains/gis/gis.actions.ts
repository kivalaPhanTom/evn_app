import { createAction } from '@reduxjs/toolkit'

export const getGisUrl = createAction<{ currentPlantId: string }>(
  'GET_GIS_URL',
)

/** Action reset state — dùng khi đổi nhà máy để tránh hiển thị URL của nhà máy cũ */
export const resetGisState = createAction('RESET_GIS_STATE')
