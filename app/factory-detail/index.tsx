import React, { useEffect, useRef, useState } from 'react'
import { Ionicons } from '@expo/vector-icons'
import { useAppDispatch, useAppSelector } from '@/core/redux/hooks'
import { Animated, ScrollView, StyleSheet, Text, View, RefreshControl } from 'react-native'
import TwinkleStars from '@/components/Background/TwinkleStarsCore'
import GradientText from '@/components/GradientText/GradientText.component'
import { textGradients } from '@/core/constants/gradients'
import { px } from '@/core/utils/scale'
import PowerSectionFactDetail from './PowerSectionFactDetail/PowerSectionFactDetail'
import ProductionOutputFactDetail from './ProductionOutputFactDetail/ProductionOutputFactDetail'
import ReservoirWaterLevel from './ReservoirWaterLevel/ReservoirWaterLevel'
import HydrologyFactDetail from './HydrologyFactDetail/HydrologyFactDetail'
import FactoryMaintenanceSchedule from './FactoryMaintenanceSchedule/FactoryMaintenanceSchedule'
import RevenueDetail from './RevenueProfitFactDetail/Revenue'
import ProfitDetail from './RevenueProfitFactDetail/Profit'
import GisMap from './GisMap/GisMap'
import { saveState } from '@/core/redux/domains/refresh'
import SectionContainer from '@/components/ui/SectionContainer/SectionContainer.component'
import { t } from 'i18next'
import { useRouter } from 'expo-router'
import { LazySection } from '@/components/LazySection/LazySection'
import TechInfoDetail from './TechInfoDetail/TechInfoDetail'
import ExistenceInfo from '@/features/home/components/Existence/ExistenceInfo'
import { setSelectedOptionsValueFactDetail } from '@/core/redux/domains/hydrology'
import { getDefaultHydrologyPeriod, HYDROLOGY_PERIOD_OPTIONS } from '@/features/home/components/Hydrology/hydrologyPeriod'
import { RootState } from '@/core/redux/store'
import { Colors } from '@/core/constants/colors'
import { useAppTheme } from '@/core/hooks/use-app-theme'
import { useThemePalette } from '@/core/constants/themePalette'
import ReportIcon from '@/components/icons/ReportIcon'
import { VisibilityProvider } from '@/core/context/visibility-context'

interface factoryDetailProps {
  companyName: string;
  location: string;
  currentPlantId: string;
  keyTab: number;
}
interface moduleItem {
  code: string;
  name: string;
  canAccess: boolean;
}

function FactoryDetail(props: factoryDetailProps) {
  const dispatch = useAppDispatch()
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const { companyName, location, currentPlantId, keyTab } = props;
  const scheme = useAppTheme()
  const isDark = scheme === 'dark'
  const p = useThemePalette()
  const { selectedOptionsValueFactDetail } = useAppSelector((state: RootState) => state.hydrologySlice)
  const { countRefesh } = useAppSelector((state: any) => state.refreshSlice)
  const { modules } = useAppSelector((state: any) => state.moduleSlice)
  const activeTabIndex = useAppSelector((state: RootState) => state.powerSlice.activeTabIndex)
  const plants = useAppSelector((state: RootState) => state.companyPlantSlice.plants)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  const [selectedHydrologyReservoirId, setSelectedHydrologyReservoirId] = useState('')

  const router = useRouter();

  const plant = plants.find((item) =>
    String(item.plantId) === currentPlantId || item.symbol === currentPlantId || item.abbreviation === currentPlantId,
  )
  useEffect(() => {
    setSelectedHydrologyReservoirId('')
    if (plant) {
      dispatch(setSelectedOptionsValueFactDetail(getDefaultHydrologyPeriod(plant.regulationType)))
    }
  }, [currentPlantId, dispatch, plant])

  const onRefresh = async () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      dispatch(saveState({
        countRefesh: countRefesh + 1
      }))
    }, 80);
  };

  const onPressCardHydro = () => {
    router.navigate({
      pathname: '/hydrology-detail' as any, params: {
        currentPlantId: currentPlantId
      }
    })
  }

  const scrollY = useRef(new Animated.Value(0)).current;
  const [shouldLoadProductionOutputFactDetail, setShouldLoadProductionOutputFactDetail] = useState(false);
  const [shouldLoadHydrology, setShouldLoadHydrology] = useState(false);
  const [shouldLoadRevenue, setShouldLoadRevenue] = useState(false);
  const [shouldLoadProfit, setShouldLoadProfit] = useState(false);
  const [shouldLoadMaintenance, setShouldLoadMaintenance] = useState(false);
  const [shouldLoadTechInfo, setShouldLoadTechInfo] = useState(false);
  const [shouldLoadMap, setShouldLoadMap] = useState(false);
  const [shouldLoadExistence, setShouldLoadExistence] = useState(false);
  const [hydrologyInViewport, setHydrologyInViewport] = useState(true);

  const checkModulePermission = (moduleCode: string): boolean => {
    let result = false;
    const moduleFound = modules.find((mod: moduleItem) => mod.code === moduleCode);
    if (moduleFound && moduleFound.canAccess) result = true;
    return result
  };

  const preloadOffset = 300; // px before entering viewport
  const thresholds = useRef({
    production: 200 - preloadOffset,
    hydrology: 600 - preloadOffset,
    revenue: 1000 - preloadOffset,
    profit: 1400 - preloadOffset,
    maintenance: 1800 - preloadOffset,
    map: 2200 - preloadOffset,
    techInfo: 2600 - preloadOffset,
    existence: 3000 - preloadOffset,
  }).current;

  useEffect(() => {
    const id = scrollY.addListener(({ value }) => {
      if (value >= thresholds.production) setShouldLoadProductionOutputFactDetail(true);
      if (value >= thresholds.hydrology) setShouldLoadHydrology(true);
      if (value >= thresholds.revenue) setShouldLoadRevenue(true);
      if (value >= thresholds.profit) setShouldLoadProfit(true);
      if (value >= thresholds.maintenance) setShouldLoadMaintenance(true);
      if (value >= thresholds.map) setShouldLoadMap(true);
      if (value >= thresholds.techInfo) setShouldLoadTechInfo(true);
      if (value >= thresholds.existence) setShouldLoadExistence(true);
      // Hydrology section: viewport = scrollY in [start, end]. Range rất rộng để animation chạy khi user đang đọc.
      const hBuffer = 100;
      const hTop = 300 - hBuffer;
      const hBottom = 4500 - hBuffer;
      const visible = value >= hTop && value < hBottom;
      setHydrologyInViewport((prev) => (prev === visible ? prev : visible));
    });
    return () => scrollY.removeListener(id);
  }, [scrollY, thresholds, currentPlantId]);
  const onChange = (val: string) => {
    dispatch(setSelectedOptionsValueFactDetail(val))
  }

  return (
    <ScrollView
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      onScroll={Animated.event(
        [{ nativeEvent: { contentOffset: { y: scrollY } } }],
        { useNativeDriver: false },
      )}
      scrollEventThrottle={16}
    >
      <View style={{ flex: 1 }} collapsable={false}>
        <VisibilityProvider value={{ hydrology: hydrologyInViewport }}>
          <TwinkleStars background={isDark ? Colors.background : Colors.lightBackground} particleDensity={50} particleColor={Colors.textColor} minSize={0.5} maxSize={2}>
          <View style={[styles.header, !isDark && styles.lightHeader]}>
            <ReportIcon size={px.f(32)} color={p.fileChartIcon} style={styles.checklistIcon} />
            <GradientText
              text={companyName}
              colors={isDark ? textGradients.water : textGradients.waterStrong}
              fontSize={px.f(30)}
              style={{ textAlign: 'center' }}
            />
            <View style={styles.locationRow}>
              <Ionicons name="location" size={px.f(12)} color="#FF6A6A" style={{ marginRight: px.h(6) }} />
              <Text style={[styles.locationText, { color: isDark ? '#C7D6E1' : '#6B7280' }]}>{location}</Text>
            </View>
          </View>

          {
            checkModulePermission('CONG_SUAT') &&
            <PowerSectionFactDetail
              currentPlantId={currentPlantId}
              keyTab={keyTab}
            />
          }
          {
            checkModulePermission('SAN_LUONG') &&
            <LazySection shouldLoad={shouldLoadProductionOutputFactDetail} minHeight={300}>
              <ProductionOutputFactDetail
                currentPlantId={currentPlantId}
                keyTab={keyTab}
              />
            </LazySection>
          }
          {
            checkModulePermission('THUY_VAN') &&
            <LazySection shouldLoad={shouldLoadHydrology} minHeight={300}>
              <SectionContainer
                title={t('hydrology')}
                actionButton={plant?.hasHydrology ? {
                  label: 'Chi tiết',
                  onPress: onPressCardHydro,
                } : undefined}
                isShowSelectButton={true}
                options={HYDROLOGY_PERIOD_OPTIONS}
                onChangeOption={onChange}
                selectedValue={selectedOptionsValueFactDetail}
              >
                <ReservoirWaterLevel
                  currentPlantId={currentPlantId}
                  selectedMaHoChua={selectedHydrologyReservoirId}
                  onSelectMaHoChua={setSelectedHydrologyReservoirId}
                />
                <HydrologyFactDetail
                  keyTab={keyTab}
                  currentPlantId={currentPlantId}
                  selectedMaHoChua={selectedHydrologyReservoirId}
                />
              </SectionContainer>
            </LazySection>
          }
          {
            plant?.hasRevenue && checkModulePermission('DOANH_THU') &&
            <LazySection shouldLoad={shouldLoadRevenue} minHeight={300}>
              <RevenueDetail plantId={String(plant.plantId)} keyTab={keyTab} />
            </LazySection>
          }
          {
            plant?.hasProfit && checkModulePermission('LOI_NHUAN') &&
            <LazySection shouldLoad={shouldLoadProfit} minHeight={300}>
              <ProfitDetail plantId={String(plant.plantId)} keyTab={keyTab} currentPlantName={companyName} />
            </LazySection>
          }
          {
            (checkModulePermission('LICH_SCL') || checkModulePermission('LICH_SUA_CHUA')) &&
            <LazySection shouldLoad={shouldLoadMaintenance} minHeight={300}>
              <FactoryMaintenanceSchedule selectedYear={selectedYear} setSelectedYear={setSelectedYear} currentPlantId={currentPlantId} />
            </LazySection>
          }
          {/* Bản đồ nhà máy — chỉ hiển thị khi có quyền BAN_DO và API get_Gis trả về URL; 404 thì ẩn hoàn toàn. */}
          {checkModulePermission('BAN_DO') && (
            <LazySection shouldLoad={shouldLoadMap} minHeight={400}>
              {plant && <GisMap currentPlantId={String(plant.plantId)} />}
            </LazySection>
          )}
          {checkModulePermission('THONG_SO') && (
            <LazySection shouldLoad={shouldLoadTechInfo} minHeight={300}>
              {plant && <TechInfoDetail
                currentPlantId={String(plant.plantId)}
                keyTab={keyTab}
              />}
            </LazySection>
          )}
          <LazySection shouldLoad={shouldLoadExistence} minHeight={300}>
            {plant && activeTabIndex === keyTab && (
              <ExistenceInfo currentPlantId={String(plant.plantId)} />
            )}
          </LazySection>
        </TwinkleStars>
        </VisibilityProvider>
      </View>
    </ScrollView>
  )
}

export default React.memo(FactoryDetail)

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
    color: '#C7D6E1',
    fontSize: px.m(13),
  },
})
