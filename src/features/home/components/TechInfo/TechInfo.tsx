import { usePlantSelection } from '@/core/hooks/use-plant-selection'
import React, { useEffect, useMemo } from 'react'
import { View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useAppDispatch, useAppSelector } from '@/core/redux/hooks'
import { RootState } from '@/core/redux/store'
import ScrollableTabBar from '@/components/ScrollableTabBar/ScrollableTabBar.component'
import SectionContainer from '@/components/ui/SectionContainer/SectionContainer.component'
import { getTechInfo } from '@/core/redux/domains/technology'
import { useLocalSearchParams } from 'expo-router'
import TechnologyInfo from '@/components/TechnologyInfo/TechnologyInfo'
import { useAppTheme } from '@/core/hooks/use-app-theme'

function TechInfo() {
  const dispatch = useAppDispatch()
  const isDark = useAppTheme() === 'dark'
  const { isLoadingTechInfo, techInfo } = useAppSelector((state: RootState) => state.techInfoSlice)
  const { currentPlantId } = useLocalSearchParams<{
    currentPlantId?: string
  }>()
  const { tabs, currentPlantId: activeTab, selectPlant } = usePlantSelection(currentPlantId)

  useEffect(() => {
    if (activeTab) {
      dispatch(getTechInfo({ currentPlantId: activeTab }))
    }
  }, [activeTab, dispatch])

  const data = useMemo(
    () =>
      techInfo.map((item) => ({
        label: item.label,
        value: String(item.value ?? ''),
        unit: item.unit,
      })),
    [techInfo],
  )

  return (
    <SectionContainer
      title="Thông số kỹ thuật"
      titleIcon={
        <Ionicons
          name="hardware-chip-outline"
          size={18}
          color={isDark ? '#60A5FA' : '#2563EB'}
        />
      }
    >
      <View>
        <ScrollableTabBar tabs={tabs} activeTab={activeTab} onTabChange={selectPlant} />
        <TechnologyInfo data={data} isLoading={isLoadingTechInfo} />
      </View>
    </SectionContainer>
  )
}

export default TechInfo