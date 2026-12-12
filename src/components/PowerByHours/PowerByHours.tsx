import React, { useEffect, useState } from 'react'
import { View, Text, TouchableOpacity } from 'react-native'
import styles from './PowerByHours.styles'
import MetricDiff from '@/components/MetricDiff/MetricDiff.component'
import AnimatedCardContainer from '@/components/AnimatedCardContainer/AnimatedCardContainer.component'
import { LineChart } from '@/components/ChartView/LineChart.component'
import { LineChartSkeleton } from '@/components/Skeletons/LineChartSkeleton'
import BarSkeleton from '@/components/Skeletons/BarSkeleton'
import { Colors } from '@/core/constants/colors'
import { px } from '@/core/utils/scale'
import { useAppTheme } from '@/core/hooks/use-app-theme'

interface HourlyPowerList {
  value: number
  label: string
}
interface Props {
  isLoading: boolean
  currentDate: string
  currentPower: number | null
  currentTime: string
  HourlyPowerList: HourlyPowerList[]
  onPressCard: any
  unit: string
  offeredPower: number | null
  offeredPowerList: (number | null)[]
  scrollToEnd?: boolean
}

function PowerByHours(props: Props) {
  const [firstLoading, setFirstLoading] = useState(true)
  const {
    isLoading,
    currentDate,
    currentPower,
    currentTime,
    HourlyPowerList,
    onPressCard,
    offeredPower,
    offeredPowerList,
    unit,
    scrollToEnd = false,
  } = props
  const title = 'P theo giờ'
  const subtitle = 'Hôm nay, ' + currentDate
  const isDark = useAppTheme() === 'dark'
  const averageValueColor = isDark ? Colors.orange : Colors.vividOrange
  const hourlyData = HourlyPowerList
    ? HourlyPowerList.map((d: any) => ({ ...d }))?.filter(
        (item) => Number(item.label?.slice(0, -1)) <= Number(currentTime?.slice(0, -1)),
      )
    : []
  useEffect(() => {
    setFirstLoading(true)
  }, [])

  useEffect(() => {
    if (!isLoading) {
      setFirstLoading(false)
    }
  }, [isLoading])
  const currentOfferedPowerList = offeredPowerList
    ? offeredPowerList
        .map((value, index: number) => ({
          value,
          label: `${index + 1}h`,
        }))
        ?.filter((item) => Number(item.label?.slice(0, -1)) <= Number(currentTime?.slice(0, -1)))
    : []
  // Thư viện lấy nhãn trục hoành từ data và bỏ chuỗi nếu mọi điểm đều null.
  const hasOfferedPowerPoints = currentOfferedPowerList.some(
    ({ value }) => typeof value === 'number' && Number.isFinite(value),
  )
  return (
    <AnimatedCardContainer>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, !isDark && { color: '#111827' }]}>{title}</Text>
          <View style={styles.headerTop}>
            <Text style={styles.subtitle}>{subtitle}</Text>
            <TouchableOpacity onPress={onPressCard} style={styles.actionButton}>
              <Text style={[styles.actionButtonText, !isDark && { color: '#4E8DF9' }]}>Chi tiết</Text>
              <Text style={[styles.actionButtonIcon, !isDark && { color: '#4E8DF9' }]}>{'>'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>HIỆN TẠI ({currentTime})</Text>
            {firstLoading || isLoading ? (
              <>
                <BarSkeleton />
                <BarSkeleton width={70} height={20} marginBottom={0} />
              </>
            ) : (
              <>
                <Text style={styles.statValueCurrent}>
                  {currentPower ?? '--'} {unit}
                </Text>
                {/* <View style={styles.changeRow}>
                  <MetricDiff diff={currentPower} compareTo={offeredPower} />
                </View> */}
              </>
            )}
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>P bản chào</Text>
            {firstLoading || isLoading ? (
              <BarSkeleton width={95} height={28} />
            ) : (
              <>
                <Text style={[styles.statValueAverage, { color: averageValueColor }]}>
                  {offeredPower !== null && offeredPower >= 0 ? offeredPower : '--'} {unit}
                </Text>
              </>
            )}
          </View>
        </View>
        <View>
          {firstLoading || isLoading ? (
            <LineChartSkeleton />
          ) : (
            <LineChart
              data={hasOfferedPowerPoints ? currentOfferedPowerList : hourlyData}
              data2={hasOfferedPowerPoints ? hourlyData : undefined}
              color={hasOfferedPowerPoints ? averageValueColor : Colors.blue}
              color2={Colors.blue}
              areaChart={hasOfferedPowerPoints}
              hideDataPoints2={false}
              hideYAxisText={true}
              includeZeroOnYAxis
              hideDataPoints1={hasOfferedPowerPoints}
              scrollToEnd={scrollToEnd}
            />
          )}
        </View>
        {/* Unit Label */}
        <Text style={styles.unitLabel}>Đơn vị: {unit}</Text>
      </View>
    </AnimatedCardContainer>
  )
}

export default PowerByHours
