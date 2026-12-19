import React, { useState, useEffect, useMemo } from 'react'
import { View, Text, TouchableOpacity, Modal } from 'react-native'
import { px } from '@/core/utils/scale'
import styles from './ProductOutputRencentDays.styles'
import AnimatedCardContainer from '@/components/AnimatedCardContainer/AnimatedCardContainer.component'
import BarSkeleton from '@/components/Skeletons/BarSkeleton'
import { Colors } from '@/core/constants/colors'
import { useAppTheme } from '@/core/hooks/use-app-theme'
import { LineChart } from '@/components/ChartView/LineChart.component'
import CompareLegend from '@/core/shared/CompareLegend'
import { LineChartSkeleton } from '../Skeletons/LineChartSkeleton'

interface ProductionData {
  date: string
  dayOfWeek: string
  actual: number
  contract: number
  samePeriod?: number
}
interface Props {
  isLoading: boolean
  productionData: ProductionData[]
  onPressCard: any
  selectedYear: number
  setSelectedYear: (year: number) => void
}
interface LegendItemData {
  type: 'box' | 'line'
  color?: string
  label: string
}

function ProductOutputRencentDays(props: Props) {
  const [firstLoading, setFirstLoading] = useState(true)
  const isDark = useAppTheme() === 'dark'
  const { isLoading, productionData, onPressCard, selectedYear, setSelectedYear } = props
  const currentYear = new Date().getFullYear()
  const contractColor = isDark ? '#eab308' : '#855100'
  const actualGreenColor = isDark ? Colors.green : Colors.actualGreen
  //
  const years = Array.from({ length: 6 }, (_, i) => currentYear - i - 1)
  const unit = 'tr.KWh'
  const { dataActual, contractData, samePeriodData } = useMemo(() => {
    // API tra ve hom nay truoc. Tao ban sao dao nguoc chi cho bieu do de qua khu o trai, hom nay o phai.
    const chronologicalData = [...productionData].reverse()

    return {
      dataActual: chronologicalData.map((item) => ({ value: item.actual, label: item.date })),
      contractData: chronologicalData.map((item) => ({ value: item.contract, label: item.date })),
      samePeriodData: chronologicalData.map((item) => ({ value: item.samePeriod ?? 0, label: item.date })),
    }
  }, [productionData])

  useEffect(() => {
    setFirstLoading(true)
  }, [])

  useEffect(() => {
    if (!isLoading) {
      setFirstLoading(false)
    }
  }, [isLoading])
  const legendItems: LegendItemData[] = [
    { type: 'line', label: 'Thực tế', color: actualGreenColor },
    { type: 'line', label: 'Hợp đồng', color: contractColor },
    { type: 'line', label: 'Cùng kỳ', color: '#7a8596' },
  ]
  return (
    <AnimatedCardContainer >
      <View style={styles.content}>
        {/* Title */}
        <Text style={[styles.title, !isDark && { color: '#374151' }]}>A - 7 NGÀY GẦN NHẤT</Text>
        <TouchableOpacity onPress={onPressCard} style={styles.actionButton}>
          <Text style={[styles.actionButtonText, !isDark && { color: '#4E8DF9' }]}>Chi tiết</Text>
          <Text style={[styles.actionButtonIcon, !isDark && { color: '#4E8DF9' }]}>{'>'}</Text>
        </TouchableOpacity>
        {/* Table Header */}
        <View style={styles.tableHeader}>
          <Text allowFontScaling={false} style={[styles.headerText, styles.col1]}>
            NGÀY
          </Text>
          <Text allowFontScaling={false} style={[styles.headerText, styles.col2]}>
            THỰC TẾ ({unit})
          </Text>
          <Text allowFontScaling={false} style={[styles.headerText, styles.col3]}>
            HỢP ĐỒNG ({unit})
          </Text>
          <View style={styles.col4}>
            <View style={styles.samePeriodHeader}>
              {(() => {
                const YearPicker: React.FC = () => {
                  const [showSelectModal, setShowSelectModal] = useState(false)

                  return (
                    <>
                      <TouchableOpacity
                        style={[styles.selectContainer, !isDark && { borderColor: 'rgba(0, 0, 0, 0.12)', backgroundColor: 'rgba(0, 0, 0, 0.04)' }]}
                        onPress={() => setShowSelectModal(true)}
                      >
                        <Text style={[styles.selectText, !isDark && { color: '#111827' }]}>{selectedYear}</Text>
                      </TouchableOpacity>

                      <Modal
                        visible={showSelectModal}
                        transparent
                        animationType="fade"
                        onRequestClose={() => setShowSelectModal(false)}
                      >
                        <TouchableOpacity
                          style={styles.modalOverlay}
                          activeOpacity={1}
                          onPress={() => setShowSelectModal(false)}
                        >
                          <View style={styles.modalContent}>
                            {years.map((year) => (
                              <TouchableOpacity
                                key={year}
                                style={[styles.selectOption, selectedYear === year && styles.selectOptionActive]}
                                onPress={() => {
                                  setSelectedYear(year)
                                  setShowSelectModal(false)
                                }}
                              >
                                <Text
                                  style={[
                                    styles.selectOptionText,
                                    selectedYear === year && styles.selectOptionTextActive,
                                  ]}
                                >
                                  {year}
                                </Text>
                              </TouchableOpacity>
                            ))}
                          </View>
                        </TouchableOpacity>
                      </Modal>
                    </>
                  )
                }

                return <YearPicker />
              })()}
            </View>
          </View>
        </View>

        <View style={[styles.separator, !isDark && { backgroundColor: 'rgba(0, 0, 0, 0.08)' }]} />

        {/* Table Rows */}
        <View
          style={styles.tableBody}
        // showsVerticalScrollIndicator={false}
        >
          {firstLoading || isLoading ? (
            <>
              <BarSkeleton width={'100%'} />
              <BarSkeleton width={'100%'} />
              <BarSkeleton width={'100%'} />
              <BarSkeleton width={'100%'} />
              <BarSkeleton width={'100%'} />
              <BarSkeleton width={'100%'} />
              <BarSkeleton width={'100%'} />
              <BarSkeleton width="100%" />
            </>
          ) : (
            <>
              {productionData.map((day, index) => {
                const isAboveContract = day.actual >= day.contract
                const actualColor = isAboveContract ? actualGreenColor : Colors.red
                const isWeekend =
                  day.dayOfWeek.toLowerCase() === 'thứ bảy' || day.dayOfWeek.toLowerCase() === 'chủ nhật'
                return (
                  <View key={index} style={[styles.rowCard, !isDark && { backgroundColor: '#E5E7EB', borderColor: 'transparent' }]}>
                    <View style={styles.tableRow}>
                      <Text
                        style={[
                          styles.cellText,
                          styles.col1,
                          styles.dateText,
                          isWeekend && styles.weekendText,
                          !isDark && { color: isWeekend ? contractColor : '#111827' },
                        ]}
                      >
                        {day.date}
                        {'\n'}
                        <Text
                          style={[
                            styles.dayOfWeek,
                            !isDark &&
                              (day.date === 'Hôm nay' || day.date === 'Hôm qua') && {
                                color: Colors.darkText,
                                opacity: 1,
                              },
                          ]}
                        >
                          {day.dayOfWeek}
                        </Text>
                      </Text>
                      <View style={styles.col2}>
                        <Text style={[styles.cellText, styles.valueText, { color: actualColor }]}>
                          {day.actual != null ? day.actual : '--'} <Text style={styles.unitText}></Text>
                        </Text>
                      </View>
                      <View style={styles.col3}>
                        <Text style={[styles.cellText, styles.valueText, styles.contractText, !isDark && { color: contractColor }]}>
                          {day.contract != null ? day.contract : '--'} <Text style={styles.unitText}></Text>
                        </Text>
                      </View>
                      <View style={styles.col3}>
                        <Text style={[styles.cellText, styles.valueText, styles.samePeriodText]}>
                          {day.samePeriod != null ? day.samePeriod : '--'}
                        </Text>
                      </View>
                    </View>
                  </View>
                )
              })}
            </>
          )}
        </View>

        {firstLoading || isLoading ? (
          <View style={{ marginTop: 20 }}>
            <LineChartSkeleton />
          </View>
        ) : (
          <View>
            <CompareLegend items={legendItems} />
            <LineChart
              data={dataActual}
              data2={contractData}
              data3={samePeriodData}
              color={actualGreenColor}
              color2={contractColor}
              color3={'#7a8596'}
              areaChart={false}
              hideYAxisText={true}
              marginLeftXLabel={20}
              scrollToEnd={true}
            />
          </View>
        )}
        {/* Legend */}
        {/* <View style={styles.legend}>
          <Text style={styles.legendText}>Màu xanh: Đạt/vượt hợp đồng • Màu đỏ: Dưới hợp đồng</Text>
        </View> */}
      </View>
    </AnimatedCardContainer>
  )
}

export default ProductOutputRencentDays
