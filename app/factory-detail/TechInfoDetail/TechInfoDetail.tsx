import React, { useEffect, useMemo } from 'react'
import { View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useAppDispatch, useAppSelector } from '@/core/redux/hooks'
import { RootState } from '@/core/redux/store'
import SectionContainer from '@/components/ui/SectionContainer/SectionContainer.component'
import { getTechInfoDetail } from '@/core/redux/domains/technology'
import TechnologyInfo from '@/components/TechnologyInfo/TechnologyInfo'
import { useAppTheme } from '@/core/hooks/use-app-theme'

interface TechInfoDetailProps {
  currentPlantId: string
  keyTab: number
}

function TechInfoDetail(props: TechInfoDetailProps) {
  const dispatch = useAppDispatch()
  const isDark = useAppTheme() === 'dark'
  const { isLoadingTechInfoDetail, techInfoDetail } = useAppSelector(
    (state: RootState) => state.techInfoSlice,
  )
  const { activeTabIndex } = useAppSelector((state: RootState) => state.powerSlice)
  const { countRefesh } = useAppSelector((state: any) => state.refreshSlice)
  const { currentPlantId, keyTab } = props

  const data = useMemo(
    () =>
      techInfoDetail.map((item) => ({
        label: item.label,
        value: String(item.value ?? ''),
        unit: item.unit,
      })),
    [techInfoDetail],
  )

  useEffect(() => {
    if (activeTabIndex === keyTab) {
      dispatch(getTechInfoDetail({ currentPlantId }))
    }
  }, [dispatch, currentPlantId, activeTabIndex, keyTab, countRefesh])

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
        <TechnologyInfo data={data} isLoading={isLoadingTechInfoDetail} />
      </View>
    </SectionContainer>
  )
}

export default TechInfoDetail