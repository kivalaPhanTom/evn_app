import React, { useEffect, useRef, useState, useCallback } from 'react'
import { useAppDispatch, useAppSelector } from '@/core/redux/hooks'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import { useLocalSearchParams } from 'expo-router'
import { ScrollView, StyleSheet, Text, View, RefreshControl, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native'
import TwinkleStars from '@/components/Background/TwinkleStarsCore'
import GradientText from '@/components/GradientText/GradientText.component'
import { textGradients } from '@/core/constants/gradients'
import { px } from '@/core/utils/scale'
import PowerSection from '@/features/home/components/PowerSection/PowerSection'
import ProductionOutput from '@/features/home/components/ProductionOutput/ProductionOutput'
import Hydrology from '@/features/home/components/Hydrology/Hydrology'
import UnitMaintenanceSchedule from '@/features/home/components/UnitMaintenanceSchedule/UnitMaintenanceSchedule'
import RevenueDetail from '@/features/home/components/RevenueProfit/RevenueProfitDetail/Revenue/Revenue'
import { Colors } from '@/core/constants/colors'
import { useAppTheme } from '@/core/hooks/use-app-theme'
import ProfitDetail from '@/features/home/components/RevenueProfit/RevenueProfitDetail/Profit/Profit'
import { saveState } from '@/core/redux/domains/refresh'
import UriWebView from '@/components/UriWebView'
import TechInfo from '@/features/home/components/TechInfo/TechInfo'
import DocumentSection from '@/features/home/components/Legal/Documents'
import ExistenceInfo from '@/features/home/components/Existence/ExistenceInfo'
import ReportIcon from '@/components/icons/ReportIcon'
import { useThemePalette } from '@/core/constants/themePalette'
import { VisibilityProvider } from '@/core/context/visibility-context'

interface moduleItem {
  code: string
  name: string
  canAccess: boolean
}
function HomeContent() {
  const dispatch = useAppDispatch()
  const [refreshing, setRefreshing] = useState<boolean>(false)
  const { countRefesh } = useAppSelector((state: any) => state.refreshSlice)
  const { modules } = useAppSelector((state: any) => state.moduleSlice)
  const { companies, selectedCompanyId } = useAppSelector((state: any) => state.companyPlantSlice)
  const { t } = useTranslation()
  const { companyName, location } = useLocalSearchParams<{
    companyName?: string | string[]
    location?: string | string[]
  }>()
  const companyTitle = Array.isArray(companyName) ? companyName[0] : companyName
  const companyLocation = Array.isArray(location) ? location[0] : location
  const scheme = useAppTheme()
  const isDark = scheme === 'dark'
  const p = useThemePalette()

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    setTimeout(() => {
      setRefreshing(false)
      dispatch(
        saveState({
          countRefesh: countRefesh + 1,
        }),
      )
    }, 80)
  }, [countRefesh, dispatch])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const task = requestIdleCallback(() => {
      setReady(true)
    })
    return () => cancelIdleCallback(task)
  }, [])

  const [shouldLoadProduction, setShouldLoadProduction] = useState(false)
  const [shouldLoadHydrology, setShouldLoadHydrology] = useState(false)
  const [shouldLoadRevenue, setShouldLoadRevenue] = useState(false)
  const [shouldLoadProfit, setShouldLoadProfit] = useState(false)
  const [shouldLoadMaintenance, setShouldLoadMaintenance] = useState(false)
  const [shouldLoadMap, setShouldLoadMap] = useState(false)
  const [shouldLoadTechInfo, setShouldLoadTechInfo] = useState(false)
  const [shouldLoadDocuments, setShouldLoadDocuments] = useState(false)
  const [shouldLoadExistence, setShouldLoadExistence] = useState(false)

  // Hydrology section: gate Animated.loop khi ra khỏi viewport (Phase 4C).
  const [hydrologyInViewport, setHydrologyInViewport] = useState(true)

  const preloadOffset = 300 // px before entering viewport
  const thresholds = useRef({
    production: 200 - preloadOffset,
    hydrology: 600 - preloadOffset,
    revenue: 1000 - preloadOffset,
    profit: 1400 - preloadOffset,
    maintenance: 1800 - preloadOffset,
    map: 2200 - preloadOffset,
    techInfo: 2600 - preloadOffset,
    documents: 3000 - preloadOffset,
    existence: 3400 - preloadOffset,
  }).current

  const lastScrollCheckRef = useRef(0)
  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const now = Date.now()
    if (now - lastScrollCheckRef.current < 100) return
    lastScrollCheckRef.current = now
    const y = event.nativeEvent.contentOffset.y
    if (y >= thresholds.production) setShouldLoadProduction(true)
    if (y >= thresholds.hydrology) setShouldLoadHydrology(true)
    if (y >= thresholds.revenue) setShouldLoadRevenue(true)
    if (y >= thresholds.profit) setShouldLoadProfit(true)
    if (y >= thresholds.maintenance) setShouldLoadMaintenance(true)
    if (y >= thresholds.map) setShouldLoadMap(true)
    if (y >= thresholds.techInfo) setShouldLoadTechInfo(true)
    if (y >= thresholds.documents) setShouldLoadDocuments(true)
    if (y >= thresholds.existence) setShouldLoadExistence(true)
    // Phase 4C: gate hydrologyInViewport trong cùng listener (không thêm Animated.event)
    const hBuffer = 100
    const hTop = 300 - hBuffer
    const hBottom = 4500 - hBuffer
    const visible = y >= hTop && y < hBottom
    setHydrologyInViewport((prev) => (prev === visible ? prev : visible))
  }

  const checkModulePermission = useCallback(
    (moduleCode: string): boolean => {
      let result = false
      const moduleFound = modules.find((mod: moduleItem) => mod.code === moduleCode)
      if (moduleFound && moduleFound.canAccess) result = true
      return result
    },
    [modules],
  )

  const selectedCompany = companies.find(
    (company: { companyId: string }) => company.companyId === selectedCompanyId,
  )
  const companyMapUrl = selectedCompany?.mapUrl?.trim() ?? ''
  const showCompanyMap = checkModulePermission('BAN_DO') && Boolean(companyMapUrl)

  return (
    <ScrollView
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      onScroll={handleScroll}
      scrollEventThrottle={32}
    >
      <VisibilityProvider value={{ hydrology: hydrologyInViewport }}>
        <TwinkleStars
        background={isDark ? Colors.background : Colors.lightBackground}
        particleDensity={50}
        particleColor={Colors.textColor}
        minSize={0.5}
        maxSize={2}
      >
        <View style={[styles.header, !isDark && styles.lightHeader]}>
          <ReportIcon size={px.f(32)} color={p.fileChartIcon} style={styles.checklistIcon} />
          <GradientText
            text={companyTitle ?? t('companyName')}
            colors={isDark ? textGradients.water : textGradients.waterStrong}
            fontSize={px.f(30)}
            style={{ textAlign: 'center' }}
          />
          <View style={styles.locationRow}>
            <Ionicons name="location" size={px.f(12)} color="#FF6A6A" style={{ marginRight: px.h(6) }} />
            <Text style={[styles.locationText, { color: isDark ? '#C7D6E1' : '#6B7280' }]}>
              {companyLocation ?? 'Đắk Lắk, Việt Nam'}{' '}
            </Text>
          </View>
        </View>
        {checkModulePermission('CONG_SUAT') && <PowerSection />}

        {checkModulePermission('SAN_LUONG') && <ProductionOutput />}

        {checkModulePermission('THUY_VAN') && <Hydrology />}

        {checkModulePermission('DOANH_THU') && <RevenueDetail />}

        {checkModulePermission('LOI_NHUAN') && <ProfitDetail />}

        {(checkModulePermission('LICH_SCL') || checkModulePermission('LICH_SUA_CHUA')) && (
          <UnitMaintenanceSchedule />
        )}
        {showCompanyMap && (
          <UriWebView
            uri={companyMapUrl}
            headers={{ 'Accept-Language': 'vi-VN,vi;q=0.9' }}
            style={{ flex: 1, height: 400, marginBottom: px.v(60) }}
          />
        )}
        {checkModulePermission('THONG_SO') && <TechInfo />}
        {checkModulePermission('PHAP_LY') && <DocumentSection />}
        <ExistenceInfo />
      </TwinkleStars>
      </VisibilityProvider>
    </ScrollView>
  )
}
export default React.memo(HomeContent)

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: {
    paddingTop: px.v(12),
    paddingBottom: px.v(40),
  },
  header: {
    marginTop: px.v(40),
    alignItems: 'center',
  },
  lightHeader: {
    paddingHorizontal: px.h(16) + px.f(32) + px.h(8),
  },
  checklistIcon: {
    position: 'absolute',
    left: px.h(16),
    top: px.v(2),
  },
  locationRow: {
    marginTop: px.v(6),
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: px.m(13),
  },
})
