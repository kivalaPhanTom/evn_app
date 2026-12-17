import React, { useState, useEffect } from 'react'
import { View, Text } from 'react-native'
import Animated, {
  cancelAnimation,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated'
import styles from './TotalPower.styles'
import AnimatedCardContainer from '@/components/AnimatedCardContainer/AnimatedCardContainer.component'
import { px } from '@/core/utils/scale'
import GradientText from '@/components/GradientText/GradientText.component'
import BarSkeleton from '@/components/Skeletons/BarSkeleton'
import DotBarSkeleton from '@/components/Skeletons/DotBarSkeleton'
import { Colors } from '@/core/constants/colors'
import { lightGradients } from '@/core/constants/gradients'
import { useAppTheme } from '@/core/hooks/use-app-theme'
import { Image } from 'expo-image'

interface PowerDetail {
  code: string
  color: string
  name: string
  value: number
}
interface Props {
  total: number
  average: number
  isLoading: boolean
  detail: PowerDetail[]
  title?: string
  unit: string
  type?: 'power' | 'product-output'
}
const ROTATION_DURATION = 3000
const lightSourceColors: Record<string, string> = {
  BTS: Colors.vividOrange,
  BK: Colors.turquoise,
  SP3: Colors.cyan,
}

function TotalPower(props: Props) {
  const [firstLoading, setFirstLoading] = useState(true)
  const { total = 0, average = 0, isLoading = false, detail = [], title = 'TỔNG CÔNG SUẤT', unit, type } = props
  const displayTotal = Math.max(Number(total) || 0, 0)
  const rotation = useSharedValue(0)
  const hasPower = Number(total) > 0

  useEffect(() => {
    setFirstLoading(true)
  }, [])

  useEffect(() => {
    if (!isLoading) {
      setFirstLoading(false)
    }
  }, [isLoading])

  useEffect(() => {
    if (type === 'power' && !isLoading && hasPower) {
      rotation.value = 0
      // -1 nghia la lap vo han; chi khoi dong khi nha may dang co cong suat.
      rotation.value = withRepeat(withTiming(360, { duration: ROTATION_DURATION, easing: Easing.linear }), -1, false)
    } else {
      // Dung tai goc hien tai khi cong suat bang 0, khong giat banh rang ve vi tri ban dau.
      cancelAnimation(rotation)
    }
  }, [type, isLoading, hasPower, rotation])

  const cogwheelAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }))

  const isDark = useAppTheme() === 'dark'
  const getSourceColor = (code: string, color?: string | null) =>
    (color && color.startsWith('#') ? color : null) || lightSourceColors[code?.trim()] || '#8b92a0'
  const totalColors =
    !isDark && type === 'power'
      ? lightGradients.darkBlue
      : !isDark && type === 'product-output'
        ? Colors.actualGreen
        : Colors.blue

  return (
    <AnimatedCardContainer>
      <View style={styles.content}>
        {/* Column 1 - Icon */}
        <View style={styles.iconSection}>
          {firstLoading || isLoading ? (
            <BarSkeleton width={40} height={40} />
          ) : (
            <View style={styles.iconPlaceholder}>
              {type === 'power' ? (
                <Animated.View style={[cogwheelAnimatedStyle]}>
                  <Image source={require('@/assets/images/cogwheel.png')} style={{ width: 50, height: 50 }} />
                </Animated.View>
              ) : (
                <Image source={require('@/assets/images/hydroelectric.png')} style={{ width: 50, height: 50 }} />
              )}
            </View>
          )}
        </View>
        {/* Left side - Total Power */}
        <View style={styles.leftSection}>
          {firstLoading || isLoading ? (
            <BarSkeleton />
          ) : (
            <>
              {/* <Text style={styles.title}>{title}</Text> */}
              <GradientText
                text={displayTotal}
                fontSize={px.f(type === 'power' ? 52 : 60)}
                colors={totalColors}
                allowFontScaling={false}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
              />
            </>
          )}

          {firstLoading || isLoading ? (
            <BarSkeleton width={95} height={28} />
          ) : (
            <>
              <Text style={styles.unit}>{unit}</Text>
              {/* <Text style={styles.average}>
                TB: {average} {unit}
              </Text> */}
            </>
          )}
        </View>

        {/* Right side - Power Sources */}
        <View style={styles.rightSection}>
          {firstLoading || isLoading ? (
            <>
              <DotBarSkeleton />
            </>
          ) : (
            <>
              {detail.map((source, index) => (
                <View key={index} style={styles.sourceItem}>
                  <View style={styles.sourceInfo}>
                    <View style={[styles.dot, { backgroundColor: getSourceColor(source.code, source.color) }]} />
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', flex: 1 }}>
                      <Text
                        style={[
                          styles.sourceName,
                          { color: getSourceColor(source.code, source.color) },
                          !isDark && { fontWeight: '700' },
                        ]}
                      >
                        {source.code}
                        {/* {source.name} <Text style={styles.sourceCode}>({source.code})</Text> */}
                      </Text>
                      <Text
                        style={[
                          styles.sourcePower,
                          {
                            color: getSourceColor(source.code, source.color),
                          },
                        ]}
                      >
                        {source.value}
                      </Text>
                    </View>
                  </View>
                  {/* <Text style={[styles.sourcePower, { color: source.color }]}>
                    {source.value} {unit}
                  </Text> */}
                </View>
              ))}
            </>
          )}
        </View>
      </View>
    </AnimatedCardContainer>
  )
}

export default TotalPower
