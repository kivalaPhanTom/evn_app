import { hydrologyDark, hydrologyLight } from '@/core/constants/hydrologyPalette'
import React, { useMemo } from 'react'
import { View, Text } from 'react-native'
import AnimatedCardContainer from '@/components/AnimatedCardContainer/AnimatedCardContainer.component'
import { px } from '@/core/utils/scale'
import styles from '@/features/factory-detail/HydrologyFactDetail/InflowOutflow/InflowOutflow.styles'
import { prepareInflowOutflowChart } from '@/features/home/components/Hydrology/InflowOutflow/inflowOutflow.data'
import { LineChart } from '@/components/ChartView/LineChart.component'
import { CircleLineIcon } from '@/components/ui/circle-line-icon'
import { useAppSelector } from '@/core/redux/hooks'
import { useAppTheme } from '@/core/hooks/use-app-theme'
import { Shadow } from 'react-native-shadow-2'

const InflowOutflow: React.FC = () => {
  const scheme = useAppTheme()
  const isDark = scheme === 'dark'
  const colors = (isDark ? hydrologyDark : hydrologyLight).inflowOutflow
  const { inflowOutflow, isLoadingInflowOutflow } = useAppSelector((state) => state.hydrologySlice)
  const { qIn: inflowPoints, qOut: outflowPoints } = inflowOutflow ?? {}
  const currentHour = new Date().getHours()
  const { inflowData, outflowData, inflowCount, outflowCount } = useMemo(
    () => prepareInflowOutflowChart(inflowPoints, outflowPoints, currentHour),
    [inflowPoints, outflowPoints, currentHour],
  )
  const hasQInData = inflowCount > 0
  const hasQOutData = outflowCount > 0
  const hasChartData = hasQInData || hasQOutData
  const primaryData = hasQInData ? inflowData : outflowData
  const secondaryData = hasQInData && hasQOutData ? outflowData : undefined

  const card = (
    <AnimatedCardContainer style={isDark ? undefined : { elevation: 0, shadowOpacity: 0, shadowRadius: 0 }}>
      <View style={styles.headerRow}>
            <Text style={[styles.pillText, { color: colors.title }]}>Lưu lượng theo giờ</Text>
            <View style={styles.notePanel}>
              {hasQInData && (
                <>
                  <CircleLineIcon color={colors.inflow} />
                  <Text style={[styles.noteText, { color: colors.noteText }]}>Qvề</Text>
                </>
              )}
              {hasQOutData && (
                <>
                  <CircleLineIcon color={colors.outflow} />
                  <Text style={[styles.noteText, { color: colors.noteText }]}>Qxả</Text>
                </>
              )}
            </View>
          </View>
          <View style={[styles.chartPanel, { backgroundColor: colors.chartBackground }, !isDark && { borderRadius: 12 }]}>
            {isLoadingInflowOutflow ? (
              <Text style={[styles.noteText, { color: colors.noteText }]}>Đang tải dữ liệu...</Text>
            ) : hasChartData ? (
              <LineChart
                data={primaryData}
                data2={secondaryData}
                color={hasQInData ? colors.inflow : colors.outflow}
                color2={colors.outflow}
                ruleTypes="solid"
                areaChart={false}
                extrapolateMissingValues={false}
                includeZeroOnYAxis
                hideDataPoints1={(hasQInData ? inflowCount : outflowCount) !== 1}
                hideDataPoints2={outflowCount !== 1}
                rulesColor={colors.grid}
                //customDataPoint={customDataPoint()}
                //customDataPoint2={customDataPoint2()}
                label1={hasQInData ? 'Qvề: ' : 'Qxả: '}
                label2={secondaryData ? 'Qxả: ' : undefined}
                height={px.v(150)}
                pointerConfig={true}
                xAxisColor={colors.axis}
                scrollToEnd={true}
              />
            ) : (
              <Text style={[styles.noteText, { color: colors.noteText }]}>Chưa có dữ liệu lưu lượng.</Text>
            )}
          </View>
    </AnimatedCardContainer>
  )

  return isDark ? (
    <>{card}</>
  ) : (
    <Shadow distance={5} startColor={colors.shadow} offset={[0, -2]} stretch>
      {card}
    </Shadow>
  )
}

export default InflowOutflow
