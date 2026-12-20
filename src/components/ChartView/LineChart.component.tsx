import { darkGradients, lightGradients } from '@/core/constants/gradients'
import { useAppTheme } from '@/core/hooks/use-app-theme'
import { createThemePalette } from '@/core/constants/themePalette'
import { GradientColors } from '@/core/types'
import { hasCompactDesignScale, px } from '@/core/utils/scale'
import React, { useEffect, useMemo, useRef } from 'react'
import { ActivityIndicator, Animated, Dimensions, View, Text } from 'react-native'
import { LineChart as GiftedLineChart } from 'react-native-gifted-charts'

export interface LineCharProps {
  data: any[]
  data2?: any[]
  data3?: any[]
  color: string
  color2: string
  color3?: string
  startFillColor2?: string
  endFillColor2?: string
  gradient?: boolean
  height?: number
  loading?: boolean
  animationDuration?: number
  gradientColors?: GradientColors
  ruleTypes?: string
  showRules?: boolean
  areaChart?: boolean
  hideDataPoints1?: boolean
  hideDataPoints2?: boolean
  hideDataPoints3?: boolean
  hideYAxisText?: boolean
  includeZeroOnYAxis?: boolean
  extrapolateMissingValues?: boolean
  customDataPoint?: React.ReactElement
  customDataPoint2?: React.ReactElement
  rulesColor?: string
  label1?: string
  label2?: string
  label3?: string
  pointerConfig?: boolean
  xAxisColor?: string
  strokeDashArray2?: number[]
  strokedashArray1?: number[]
  spacing?: number
  curved?: boolean
  areaChart2?: boolean
  areaChart3?: boolean
  showValuesAsDataPointsText?: boolean
  animateOnDataChange?: boolean
  marginLeftXLabel?: number
  scrollToEnd?: boolean
}

export const LineChart: React.FC<LineCharProps> = ({
  data,
  data2 = undefined,
  data3 = undefined,
  color = '#FBBF24',
  color2 = '#2563EB',
  color3 = '#22D3EE',
  startFillColor2 = '#2563EB',
  endFillColor2 = '#2563EB',
  gradient = true,
  height = px.v(hasCompactDesignScale() ? 320 : 220),
  loading = false,
  animationDuration = 1000,
  ruleTypes = 'dash',
  showRules = true,
  areaChart = true,
  hideDataPoints1 = false,
  hideDataPoints2 = false,
  hideDataPoints3 = false,
  hideYAxisText = false,
  includeZeroOnYAxis = false,
  extrapolateMissingValues = true,
  customDataPoint,
  customDataPoint2,
  rulesColor,
  label1,
  label2,
  label3,
  pointerConfig,
  xAxisColor,
  strokeDashArray2,
  strokedashArray1,
  spacing = 5,
  curved = false,
  areaChart2 = false,
  areaChart3 = false,
  showValuesAsDataPointsText = true,
  animateOnDataChange = false,
  marginLeftXLabel = 0,
  scrollToEnd = false,
}) => {
  const scheme = useAppTheme()
  const isDark = scheme === 'dark'
  const palette = createThemePalette(isDark)
  const resolvedRulesColor = rulesColor ?? palette.gridRule
  const resolvedXAxisColor = xAxisColor ?? palette.xAxis
  const fadeAnim = useRef(new Animated.Value(0)).current
  // react-native-gifted-charts adds internal fields (for example
  // `isActiveClone`) to each data point. Redux Toolkit freezes state objects
  // in development, so pass mutable copies instead of Redux references.
  const mutableData = useMemo(() => (data ?? []).map((item) => ({ ...item, pointerColor: color })), [data, color])
  const mutableData2 = useMemo(() => data2?.map((item) => ({ ...item, pointerColor: color2 })), [data2, color2])
  const mutableData3 = useMemo(() => data3?.map((item) => ({ ...item, pointerColor: color3 })), [data3, color3])
  const pointerRadius = px.h(6)

  //const gradients = isDark ? darkGradients : lightGradients
  //const [startColor, endColor] = gradients[color] || gradients.blue

  // ===== Fade-in Animation =====
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start()
  }, [fadeAnim])

  const commonProps = {
    data: mutableData,
    data2: mutableData2,
    data3: mutableData3,
    animateOnDataChange: animateOnDataChange,
    animationDuration,
    yAxisTextStyle: {
      color: isDark ? '#d1d5db' : '#6b7280',
      fontSize: px.m(12),
    },
    xAxisLabelTextStyle: {
      color: isDark ? '#d1d5db' : '#6b7280',
      fontSize: px.m(12),
      marginLeft: px.h(marginLeftXLabel),
    },
    rulesColor: isDark ? '#374151' : '#e5e7eb',
    yAxisColor: isDark ? '#4b5563' : '#e5e7eb',
    xAxisColor: isDark ? '#4b5563' : '#e5e7eb',
  }

  const screenWidth = Dimensions.get('window').width
  const allValues = [...(data || []), ...(data2 || []), ...(data3 || [])]
    .map((item) => item?.value)
    .filter((value): value is number => typeof value === 'number' && Number.isFinite(value))

  const overallMax = allValues.length ? Math.max(...allValues) : 0
  const overallMin = allValues.length ? Math.min(...allValues) : 0
  const yAxisMin = includeZeroOnYAxis ? Math.min(0, overallMin) : overallMin
  const valueRange = overallMax - yAxisMin
  const noOfSections = 3

  const getNiceStep = (range: number, sections: number) => {
    if (!Number.isFinite(range) || range <= 0) return 1
    const roughStep = range / sections

    const magnitude = Math.pow(10, Math.floor(Math.log10(roughStep)))
    const normalized = roughStep / magnitude

    let niceNormalized

    if (normalized <= 1) niceNormalized = 1
    else if (normalized <= 2) niceNormalized = 2
    else if (normalized <= 5) niceNormalized = 5
    else niceNormalized = 10

    return niceNormalized * magnitude
  }
  const niceStep = getNiceStep(valueRange, noOfSections)
  const niceRange = niceStep * noOfSections
  const labelHeadroom = Math.min(px.m(26), height / 3)
  const maxValue =
    showValuesAsDataPointsText && height > 0
      ? Math.max(niceRange, (valueRange * height) / (height - labelHeadroom))
      : niceRange

  // ===== Render Chart =====
  return (
    <View style={{ overflow: 'hidden', paddingTop: px.v(4) }}>
      <GiftedLineChart
        key={`${data.length}-${data2?.length || 0}-${data3?.length || 0}`}
        {...commonProps}
        extrapolateMissingValues={extrapolateMissingValues}
        curved={curved}
        areaChart={areaChart}
        areaChart2={areaChart2}
        areaChart3={areaChart3}
        startFillColor2={startFillColor2}
        endFillColor2={endFillColor2}
        startOpacity={0.3}
        endOpacity={0.3}
        spacing={screenWidth / spacing}
        thickness={px.h(5)}
        color={color}
        color2={color2}
        color3={color3}
        startOpacity2={0.3}
        endOpacity1={0}
        height={height}
        maxValue={maxValue}
        yAxisOffset={yAxisMin}
        hideDataPoints1={hideDataPoints1}
        hideDataPoints2={hideDataPoints2}
        hideDataPoints3={hideDataPoints3}
        dataPointsColor1={color}
        dataPointsColor2={color2}
        dataPointsColor3={color3}
        dataPointsRadius1={px.h(6)}
        dataPointsRadius2={px.h(6)}
        dataPointsRadius3={px.h(6)}
        showValuesAsDataPointsText={showValuesAsDataPointsText}
        textColor2={color2}
        textFontSize2={px.m(13)}
        textShiftY={-10}
        textShiftX={-5}
        textColor1={color}
        showVerticalLines={false}
        hideYAxisText={hideYAxisText}
        yAxisColor="transparent"
        hideRules={!showRules}
        {...(showRules && ruleTypes && { xAxisColor: resolvedXAxisColor, rulesColor: resolvedRulesColor, dashGap: 10, dashWidth: 5, rulesType: ruleTypes })}
        noOfSections={noOfSections}
        initialSpacing={30}
        endSpacing={15}
        strokeDashArray1={strokedashArray1}
        strokeDashArray2={strokeDashArray2}
        showXAxisIndices={true}
        scrollToEnd={scrollToEnd}
        formatYLabel={(value) => {
          const num = Number(value)
          if (isNaN(num)) return value
          return parseFloat(num.toFixed(2)).toString()
        }}
        //customDataPoint={customDataPoint ? () => customDataPoint : undefined}
        pointerConfig={
          pointerConfig
            ? {
              pointerStripHeight: height,
              pointerStripColor: isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)',
              pointerStripWidth: 2,
              strokeDashArray: [5, 5],
              pointerColor: color,
              radius: pointerRadius,
              pointerLabelWidth: px.h(100),
              pointerLabelHeight: px.v(90),
              activatePointersOnLongPress: true,
              autoAdjustPointerLabelPosition: true,
              persistPointer: true,
              resetPointerOnDataChange: false,
              pointer1Color: color,
              pointer2Color: color2,
              pointerComponent: extrapolateMissingValues
                ? undefined
                : (item: { hideDataPoint?: boolean; pointerColor?: string }) => {
                    if (item?.hideDataPoint) return null
                    return <View style={{
                      width: pointerRadius * 2,
                      height: pointerRadius * 2,
                      borderRadius: pointerRadius,
                      backgroundColor: item?.pointerColor,
                    }} />
                  },
              pointerLabelComponent: (items: any) => {
                const showValue = (index: number) => typeof items[index]?.value === 'number'
                if (!extrapolateMissingValues && ![0, 1, 2].some(showValue)) return null
                const label1Tmp = label1 || data?.find(i => i.id === items[0]?.id)?.label
                const label2Tmp = label2 || data2?.find(i => i.id === items[1]?.id)?.label
                const label3Tmp = label3 || data3?.find(i => i.id === items[2]?.id)?.label
                return (
                  <View
                    style={{
                      height: px.v(90),
                      width: px.h(200),
                      justifyContent: 'center',
                      alignItems: 'center',
                      marginTop: px.v(-5),
                      marginLeft: px.h(-40),
                    }}
                  >
                    <View
                      style={{
                        paddingHorizontal: px.h(14),
                        paddingVertical: px.v(6),
                        borderRadius: px.m(8),
                        backgroundColor: isDark ? '#1f2937' : '#f9fafb',
                        borderWidth: 1,
                        borderColor: isDark ? '#374151' : '#e5e7eb',
                      }}
                    >
                      {(extrapolateMissingValues || showValue(0)) && (
                        <Text
                          style={{
                            textAlign: 'left',
                            color: color,
                            fontSize: px.m(16),
                          }}
                        >
                          {(label1Tmp + " ") + items[0]?.value}
                        </Text>
                      )}
                      {items[1] && (extrapolateMissingValues || showValue(1)) && (
                        <Text
                          style={{
                            textAlign: 'left',
                            color: color2,
                            fontSize: px.m(16),
                            marginTop: px.v(4),
                          }}
                        >
                          {(label2Tmp + " ") + items[1]?.value}
                        </Text>
                      )}
                      {items[2] && (extrapolateMissingValues || showValue(2)) && (
                        <Text
                          style={{
                            textAlign: 'left',
                            color: color3,
                            fontSize: px.m(16),
                            marginTop: px.v(4),
                          }}
                        >
                          {(label3Tmp + " ") + items[2]?.value}
                        </Text>
                      )}
                    </View>
                  </View>
                )
              },
            }
            : undefined
        }
      />
    </View>
  )
}
