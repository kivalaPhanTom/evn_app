import React, { useEffect, useMemo, useState } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import AnimatedCardContainer from '@/components/AnimatedCardContainer/AnimatedCardContainer.component'
import { useAppTheme } from '@/core/hooks/use-app-theme'
import { createThemePalette } from '@/core/constants/themePalette'
import BarSkeleton from '../Skeletons/BarSkeleton'
import { getSpecVisual, parseSpecValueAndUnit } from './techSpecTheme'

export type InfoItem = {
  label: string
  value: string
  unit?: string
}

interface Props {
  data: InfoItem[]
  isLoading: boolean
}

const VISIBLE_LINES_COLLAPSED = 6

function TechnologyInfo(props: Props) {
  const [firstLoading, setFirstLoading] = useState(true)
  const [expanded, setExpanded] = useState(false)
  const { data, isLoading } = props
  const scheme = useAppTheme()
  const isDark = scheme === 'dark'
  const styles = useMemo(() => createStyles(isDark), [isDark])

  const hasMoreThanVisible = data.length > VISIBLE_LINES_COLLAPSED
  const displayData =
    expanded || !hasMoreThanVisible ? data : data.slice(0, VISIBLE_LINES_COLLAPSED)
  const showSkeleton = firstLoading || isLoading

  useEffect(() => {
    if (!isLoading && firstLoading) {
      const id = requestAnimationFrame(() => {
        setFirstLoading(false)
      })
      return () => cancelAnimationFrame(id)
    }
  }, [isLoading, firstLoading])

  return (
    <AnimatedCardContainer style={styles.infoContainer}>
      <View>
        {/* Header strip */}
        <View style={styles.headerStrip}>
          <View style={styles.headerLeft}>
            <View style={styles.headerIconChip}>
              <Ionicons
                name="analytics-outline"
                size={18}
                color={isDark ? '#60A5FA' : '#2563EB'}
              />
            </View>
            <View style={styles.headerTextWrap}>
              <Text style={styles.headerTitle}>CHỈ SỐ KỸ THUẬT</Text>
              <Text style={styles.headerSubtitle}>Thông số thiết kế &amp; vận hành</Text>
            </View>
          </View>

          {!showSkeleton && data.length > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{`${data.length} chỉ số`}</Text>
            </View>
          )}
        </View>

        {showSkeleton ? (
          <View style={styles.skeletonList}>
            <BarSkeleton width="100%" height={48} marginBottom={8} marginTop={0} />
            <BarSkeleton width="100%" height={48} marginBottom={8} marginTop={0} />
            <BarSkeleton width="100%" height={48} marginBottom={8} marginTop={0} />
            <BarSkeleton width="100%" height={48} marginBottom={8} marginTop={0} />
            <BarSkeleton width="100%" height={48} marginBottom={8} marginTop={0} />
            <BarSkeleton width="100%" height={48} marginBottom={0} marginTop={0} />
          </View>
        ) : data.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconWrap}>
              <Ionicons
                name="document-text-outline"
                size={24}
                color={isDark ? '#60A5FA' : '#2563EB'}
              />
            </View>
            <Text style={styles.emptyText}>Không có dữ liệu thông số kỹ thuật</Text>
          </View>
        ) : (
          <>
            {displayData.map((item, index) => {
              const { displayValue, displayUnit } = parseSpecValueAndUnit(item.value, item.unit)
              const visual = getSpecVisual(item.label, displayValue, displayUnit, index, isDark)
              const isLongValue = displayValue.length > 22 && !displayUnit

              return (
                <View
                  key={`${item.label}-${index}`}
                  style={[
                    styles.rowCard,
                    {
                      backgroundColor: visual.colors.rowBg,
                      borderColor: visual.colors.rowBorder,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.accentBar,
                      { backgroundColor: visual.colors.accent },
                    ]}
                  />

                  <View style={styles.rowInner}>
                    <View
                      style={[
                        styles.iconChip,
                        {
                          backgroundColor: visual.colors.iconBg,
                          borderColor: visual.colors.iconBorder,
                        },
                      ]}
                    >
                      <Ionicons
                        name={visual.icon}
                        size={17}
                        color={visual.colors.accent}
                      />
                    </View>

                    {isLongValue ? (
                      <View style={styles.stackedContent}>
                        <Text style={styles.stackedLabel}>{item.label}</Text>
                        <Text
                          style={[
                            styles.stackedValue,
                            { color: visual.colors.valueColor },
                          ]}
                        >
                          {displayValue}
                        </Text>
                      </View>
                    ) : (
                      <View style={styles.inlineContent}>
                        <Text style={styles.label}>{item.label}</Text>
                        <View style={styles.valueGroup}>
                          <Text
                            style={[
                              styles.value,
                              { color: visual.colors.valueColor },
                            ]}
                          >
                            {displayValue}
                          </Text>
                          {!!displayUnit && (
                            <View
                              style={[
                                styles.unitBadge,
                                {
                                  backgroundColor: visual.colors.unitBg,
                                  borderColor: visual.colors.unitBorder,
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.unitText,
                                  { color: visual.colors.unitText },
                                ]}
                              >
                                {displayUnit}
                              </Text>
                            </View>
                          )}
                        </View>
                      </View>
                    )}
                  </View>
                </View>
              )
            })}

            {hasMoreThanVisible && (
              <TouchableOpacity
                onPress={() => setExpanded((prev) => !prev)}
                activeOpacity={0.78}
                style={styles.expandTouchable}
              >
                <View style={styles.expandButton}>
                  <Text style={styles.expandText}>
                    {expanded
                      ? 'Thu gọn'
                      : `Xem thêm ${data.length - VISIBLE_LINES_COLLAPSED} thông số`}
                  </Text>
                  <Ionicons
                    name={expanded ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color={isDark ? '#60A5FA' : '#2563EB'}
                  />
                </View>
              </TouchableOpacity>
            )}
          </>
        )}
      </View>
    </AnimatedCardContainer>
  )
}

export default TechnologyInfo

const createStyles = (isDark: boolean) => {
  const p = createThemePalette(isDark)

  return StyleSheet.create({
    infoContainer: {
      boxShadow: isDark
        ? '0px 2px 4px rgba(0, 0, 0, 0.3)'
        : '0px 0px 50px -25px rgba(0, 0, 0, 0.5)',
    },
    headerStrip: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingBottom: 12,
      marginBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: p.divider,
      gap: 8,
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      gap: 10,
    },
    headerIconChip: {
      width: 34,
      height: 34,
      borderRadius: 17,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: isDark ? 'rgba(37, 99, 235, 0.30)' : p.chipBg,
    },
    headerTextWrap: {
      flex: 1,
    },
    headerTitle: {
      fontSize: 14,
      fontWeight: '700',
      letterSpacing: 0.5,
      color: p.textPrimary,
    },
    headerSubtitle: {
      fontSize: 11.5,
      marginTop: 1,
      color: p.textSecondary,
    },
    countBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      borderWidth: 1,
      backgroundColor: isDark ? 'rgba(59, 130, 246, 0.18)' : p.chipBg,
      borderColor: isDark ? 'rgba(96, 165, 250, 0.32)' : 'rgba(37, 99, 235, 0.22)',
    },
    countBadgeText: {
      fontSize: 11.5,
      fontWeight: '700',
      color: isDark ? '#60A5FA' : '#2563EB',
    },
    skeletonList: {
      paddingTop: 2,
    },
    emptyState: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 28,
      gap: 10,
    },
    emptyIconWrap: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: isDark ? 'rgba(37, 99, 235, 0.20)' : p.chipBg,
    },
    emptyText: {
      fontSize: 13.5,
      fontWeight: '500',
      color: p.textSecondary,
    },
    rowCard: {
      flexDirection: 'row',
      alignItems: 'stretch',
      borderRadius: 12,
      borderWidth: 1,
      marginBottom: 8,
      overflow: 'hidden',
    },
    accentBar: {
      width: 3.5,
    },
    rowInner: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 10,
      paddingHorizontal: 11,
      gap: 10,
    },
    iconChip: {
      width: 34,
      height: 34,
      borderRadius: 10,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    inlineContent: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    label: {
      flex: 1,
      fontSize: 13.5,
      lineHeight: 19,
      fontWeight: '500',
      color: isDark ? 'rgba(255, 255, 255, 0.82)' : p.textLabel,
      paddingRight: 8,
    },
    valueGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      flexWrap: 'wrap',
      gap: 6,
      maxWidth: '54%',
      flexShrink: 0,
    },
    value: {
      fontSize: 14.5,
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
      textAlign: 'right',
    },
    unitBadge: {
      borderWidth: 1,
      borderRadius: 6,
      paddingHorizontal: 6,
      paddingVertical: 2,
    },
    unitText: {
      fontSize: 11,
      fontWeight: '600',
    },
    stackedContent: {
      flex: 1,
      gap: 3,
    },
    stackedLabel: {
      fontSize: 12,
      fontWeight: '500',
      color: p.textSecondary,
    },
    stackedValue: {
      fontSize: 13.5,
      lineHeight: 19,
      fontWeight: '600',
      textAlign: 'left',
    },
    expandTouchable: {
      marginTop: 4,
    },
    expandButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingVertical: 10,
      paddingHorizontal: 14,
      borderRadius: 999,
      borderWidth: 1,
      backgroundColor: isDark ? 'rgba(59, 130, 246, 0.16)' : p.chipBg,
      borderColor: isDark ? 'rgba(96, 165, 250, 0.32)' : 'rgba(37, 99, 235, 0.22)',
    },
    expandText: {
      fontSize: 13,
      fontWeight: '600',
      color: isDark ? '#60A5FA' : '#2563EB',
    },
  })
}
