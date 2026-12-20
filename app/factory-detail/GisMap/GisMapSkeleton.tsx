import React, { useEffect, useRef } from 'react'
import { View, StyleSheet, Animated } from 'react-native'
import { useAppTheme } from '@/core/hooks/use-app-theme'
import SectionContainer from '@/components/ui/SectionContainer/SectionContainer.component'

/**
 * Skeleton placeholder cho khối bản đồ (WebView) khi đang gọi API get_Gis.
 * Có title + khối map height ~400 để giữ layout ổn định, tránh nhảy khi load xong.
 */
export default function GisMapSkeleton() {
  const scheme = useAppTheme()
  const isDark = scheme === 'dark'
  const progress = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(progress, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(progress, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    ).start()
  }, [progress])

  const opacity = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  })

  return (
    <SectionContainer title="Bản đồ nhà máy">
      <View style={styles.wrapper}>
        <Animated.View
          style={[
            styles.mapBlock,
            {
              backgroundColor: isDark
                ? 'rgba(255,255,255,0.08)'
                : 'rgba(0,0,0,0.08)',
              opacity,
            },
          ]}
        />
      </View>
    </SectionContainer>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 0,
  },
  mapBlock: {
    height: 400,
    borderRadius: 12,
    width: '100%',
  },
})
