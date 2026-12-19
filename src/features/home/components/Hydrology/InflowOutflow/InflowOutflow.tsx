import { hydrologyLight as light, hydrologyDark as dark } from '@/core/constants/hydrologyPalette'
import React, { useEffect, useMemo } from 'react'
import { View, Text, StyleSheet } from 'react-native'
import AnimatedCardContainer from '@/components/AnimatedCardContainer/AnimatedCardContainer.component'
import GradientText from '@/components/GradientText/GradientText.component'
import AnimatedNumber from '@/components/AnimatedNumber/AnimatedNumber.component'
import { px } from '@/core/utils/scale'
import StackedBar, { StackedItem } from '@/components/StackedBar/StackedBar.component'
import styles from './InflowOutflow.styles'
import FlowMetricCard from '@/components/FlowMetricCard/FlowMetricCard.component'
import { LineChart } from '@/components/ChartView/LineChart.component'
import { Image } from 'expo-image'
import { CircleLineIcon } from '@/components/ui/circle-line-icon'
import { useAppDispatch, useAppSelector } from '@/core/redux/hooks'
import { getInflowOutflow } from '@/core/redux/domains/hydrology'
import { isEmpty } from '@/core/utils/utils'
import { useAppTheme } from '@/core/hooks/use-app-theme'
import SquareSkeleton from '@/components/Skeletons/SquareSkelenton'
import BarSkeleton from '@/components/Skeletons/BarSkeleton'
import { prepareInflowOutflowChart } from './inflowOutflow.data'

interface InflowOutflowProps {
  plantId: string | number
  maHoChua?: string
}

const roundToOneDecimal = (value: unknown): number => {
  const numericValue = Number(value)
  return Number.isFinite(numericValue) ? Number(numericValue.toFixed(1)) : 0
}

const InflowOutflow: React.FC<InflowOutflowProps> = ({ plantId, maHoChua }) => {
  const scheme = useAppTheme()
  const isDark = scheme === 'dark'
  const customDataPoint = () => (
    <View
      style={{
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: isDark ? dark.inflow : '#00DF73',
        borderColor: isDark ? dark.text : '#FFF',
        borderWidth: 2,
        transform: [{ translateX: -6 }, { translateY: -6 }],
      }}
    />
  )

  const customDataPoint2 = () => (
    <View
      style={{
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: isDark ? dark.chart.outflow : '#FB923C',
        borderColor: isDark ? dark.text : '#FFF',
        borderWidth: 2,
      }}
    />
  )

  const dispatch = useAppDispatch()
  const { selectedCompanyId: companyId } = useAppSelector((state: any) => state.companyPlantSlice)
  const { countRefesh } = useAppSelector((state: any) => state.refreshSlice)
  const { isLoadingInflowOutflow } = useAppSelector((state: any) => state.hydrologySlice)
  const inflowOutflowData = useAppSelector((state) => state.hydrologySlice.inflowOutflow)
  const cards = Array.isArray(inflowOutflowData?.cards) ? inflowOutflowData.cards : []
  const { qIn, qOut } = inflowOutflowData ?? {}
  const currentHour = new Date().getHours()
  const { inflowData, outflowData, inflowCount, outflowCount } = useMemo(
    () => prepareInflowOutflowChart(qIn, qOut, currentHour),
    [qIn, qOut, currentHour],
  )
  const hasInflow = inflowCount > 0
  const hasOutflow = outflowCount > 0
  const hasChartData = hasInflow || hasOutflow
  const inflowColor = isDark ? dark.inflow : light.inflow
  const outflowColor = isDark ? dark.chart.outflow : light.warning
  const isEmptyData = cards.length === 0 && !hasChartData
  const inflow = cards[0]
  const outflow = cards[1]
  const xtflow = cards[2]

  useEffect(() => {
    // Dispatch action to fetch inflow/outflow data
    if (plantId && companyId) dispatch(getInflowOutflow({ plantId, companyId, maHoChua }))
  }, [dispatch, plantId, companyId, maHoChua, countRefesh])

  return (
    <>
      {!isLoadingInflowOutflow && isEmptyData && (
        <View style={styles.content}>
          <Text style={[styles.noteText, !isDark && { color: light.muted }]}>Chưa có dữ liệu lưu lượng.</Text>
        </View>
      )}
      {(isLoadingInflowOutflow || !isEmptyData) && (
        <>
          <View style={styles.content}>
            <View style={styles.summaryCard}>
              {isLoadingInflowOutflow ? (
                <>
                  <SquareSkeleton count={1} size={100} />
                  <SquareSkeleton count={1} size={100} />
                </>
              ) : (
                <>
                  <FlowMetricCard
                    label="Q"
                    label1="về"
                    value={roundToOneDecimal(inflow?.value)}
                    unit={inflow?.unit ?? "m³/s"}
                    color={isDark ? dark.inflow : light.inflow}
                    icon="↑"
                  />
                  <FlowMetricCard
                    label="Q"
                    label1="cm"
                    value={roundToOneDecimal(outflow?.value)}
                    unit={outflow?.unit ?? "m³/s"}
                    color={isDark ? dark.outflow : light.outflow}
                    icon="↓"
                  />
                  <FlowMetricCard
                    label="Q"
                    label1="xt"
                    value={roundToOneDecimal(xtflow?.value)}
                    unit={xtflow?.unit ?? "m³/s"}
                    color={isDark ? dark.outflow : light.outflow}
                    icon="↓"
                  />
                </>
              )}
            </View>
          </View>
          {!isLoadingInflowOutflow && hasChartData && (
            <View style={styles.notePanel}>
              {hasInflow && (
                <>
                  <CircleLineIcon color={inflowColor} />
                  <Text style={[styles.noteText, !isDark && { color: light.muted }]}>Qvề</Text>
                </>
              )}
              {hasOutflow && (
                <>
                  <CircleLineIcon color={outflowColor} />
                  <Text style={[styles.noteText, !isDark && { color: light.muted }]}>Qxả (Qcm + Qxt)</Text>
                </>
              )}
            </View>
          )}

          <View>
            {isLoadingInflowOutflow ? (
              <BarSkeleton width={'100%'} alignSelf="center" height={75} />
            ) : hasChartData ? (
              <LineChart
                data={hasInflow ? inflowData : outflowData}
                data2={hasInflow && hasOutflow ? outflowData : undefined}
                color={hasInflow ? inflowColor : outflowColor}
                color2={outflowColor}
                ruleTypes="solid"
                areaChart={false}
                extrapolateMissingValues={false}
                includeZeroOnYAxis
                hideDataPoints1={(hasInflow ? inflowCount : outflowCount) !== 1}
                hideDataPoints2={outflowCount !== 1}
                rulesColor={isDark ? dark.chart.flowGrid : light.grid}
                label1={hasInflow ? 'Qvề: ' : 'Qxả: '}
                label2="Qxả: "
                height={px.v(200)}
                pointerConfig={true}
                xAxisColor={isDark ? dark.chart.flowGrid : light.grid}
                scrollToEnd={true}
              />
            ) : (
              <Text style={[styles.noteText, !isDark && { color: light.muted }]}>Chưa có dữ liệu lưu lượng theo giờ.</Text>
            )}
          </View>
        </>
      )}
    </>
  )
}

export default React.memo(InflowOutflow)
