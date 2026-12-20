import { get } from '@/core/service/api.service'

export interface VersionResult {
  latestVersion: string
  forceUpdate: boolean
  message?: string
  storeUrl?: {
    ios?: string
    android?: string
  }
}

export interface VersionResponse extends VersionResult {
  Result?: VersionResult
}

export async function checkAppVersion(platform: string, version: string): Promise<VersionResponse> {
  const res = await get<VersionResponse>(`/api/API/v2/App_Version?platform=${platform}&version=${version}`)
  return res.data
}

export function extractVersionResult(res?: VersionResponse | null): VersionResult | null {
  if (!res) return null
  if (res.Result && typeof res.Result === 'object') return res.Result
  return {
    latestVersion: res.latestVersion,
    forceUpdate: res.forceUpdate,
    message: res.message,
    storeUrl: res.storeUrl,
  }
}

export default { checkAppVersion }
