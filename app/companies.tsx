import AnimatedCardContainer from '@/components/AnimatedCardContainer/AnimatedCardContainer.component'
import TwinkleStars from '@/components/Background/TwinkleStarsCore'
import ConfirmDialog from '@/components/ConfirmDialog/ConfirmDialog.component'
import SectionContainer from '@/components/ui/SectionContainer/SectionContainer.component'
import { Colors } from '@/core/constants/colors'
import { useAppTheme } from '@/core/hooks/use-app-theme'
import { useAppDispatch, useAppSelector } from '@/core/redux/hooks'
import { getPlants, restoreCompanies } from '@/core/redux/domains/company-plant'
import { px } from '@/core/utils/scale'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import React, { useContext, useEffect, useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import AsyncStorage from '@react-native-async-storage/async-storage'
import Constants from 'expo-constants'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/core/context/AuthProvider'
import { ThemeToggleContext } from '@/core/context/theme'

interface StatusNoticeProps {
  isDark: boolean
  variant: 'error' | 'empty'
  title: string
  description: string
}

function StatusNotice({ isDark, variant, title, description }: StatusNoticeProps) {
  const isError = variant === 'error'
  const accentColor = isError ? Colors.vividOrange : Colors.blue

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.noticeCard, isDark ? styles.noticeCardDark : styles.noticeCardLight]}
    >
      <Text style={[styles.noticeTitle, { color: isDark ? Colors.white : '#111827' }]}>{title}</Text>
      <Text style={[styles.noticeDescription, { color: isDark ? '#B6C3D3' : Colors.darkText }]}>{description}</Text>
    </View>
  )
}

export default function CompaniesScreen() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const { companies, companiesStatus, companiesError, plantsStatus, plantsError } = useAppSelector(
    (state) => state.companyPlantSlice,
  )
  const scheme = useAppTheme()
  const isDark = scheme === 'dark'
  const router = useRouter()
  const { logout } = useAuth()
  const { setPreference } = useContext(ThemeToggleContext)
  const [menuOpen, setMenuOpen] = useState(false)
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false)
  const [username, setUsername] = useState('')
  const lightOn = !isDark
  useEffect(() => {
    if (companiesStatus === 'idle') dispatch(restoreCompanies())
  }, [companiesStatus, dispatch])
  useEffect(() => {
    void (async () => {
      try {
        const stored = await AsyncStorage.getItem('USERNAME')
        const fallback = stored ?? (await AsyncStorage.getItem('COMPANIES_USER_ID'))
        setUsername(fallback ?? '')
      } catch {
        setUsername('')
      }
    })()
  }, [])
  const onPress = (companyId: string) => {
    dispatch(getPlants(companyId))
  }
  const appVersion = Constants.expoConfig?.version ?? ''
  const onLogout = async () => {
    await logout()
    router.replace('/login')
  }

  return (
    <TwinkleStars
      background={lightOn ? Colors.lightBackground : Colors.background}
      particleDensity={50}
      particleColor={Colors.textColor}
      minSize={0.5}
      maxSize={2}
    >
      <SafeAreaView style={styles.flex} edges={['top']}>
        {menuOpen && <Pressable style={styles.backdrop} onPress={() => setMenuOpen(false)} />}
        <View style={styles.userBadge} pointerEvents="none">
          <Ionicons name="person-circle-outline" size={px.f(22)} color={lightOn ? '#374151' : '#C7D6E1'} />
          <Text style={[styles.userText, { color: lightOn ? '#111827' : '#FFFFFF' }]} numberOfLines={1}>
            {username}
          </Text>
        </View>
        <View style={styles.header}>
          <Pressable onPress={() => setMenuOpen((v) => !v)} hitSlop={10}>
            <Ionicons name="settings" size={px.f(30)} color={lightOn ? '#374151' : isDark ? '#FFFFFF' : '#111827'} />
          </Pressable>
          {menuOpen && (
            <View style={[styles.menu, lightOn ? styles.menuLight : styles.menuDark]}>
              <Pressable
                style={({ pressed }) => [
                  styles.menuRow,
                  pressed && (lightOn ? styles.menuRowPressedLight : styles.menuRowPressedDark),
                ]}
                onPress={() => setPreference(isDark ? 'light' : 'dark')}
              >
                <Text style={[styles.menuText, lightOn ? styles.menuTextLight : styles.menuTextDark]}>
                  {t('common.backgroundColor')}
                </Text>
                <View hitSlop={8} style={[styles.toggleTrack, { backgroundColor: lightOn ? '#F97316' : '#111827' }]}>
                  <View style={styles.toggleInner}>
                    {lightOn ? (
                      <>
                        <Ionicons name="sunny" size={px.f(13)} color="#FFFFFF" />
                        <View style={styles.toggleThumb} />
                      </>
                    ) : (
                      <>
                        <View style={styles.toggleThumb} />
                        <Ionicons name="moon-outline" size={px.f(13)} color="#FFFFFF" />
                      </>
                    )}
                  </View>
                </View>
              </Pressable>
              <Pressable
                style={({ pressed }) => [
                  styles.menuRow,
                  pressed && (lightOn ? styles.menuRowPressedLight : styles.menuRowPressedDark),
                ]}
                onPress={() => {
                  setMenuOpen(false)
                  setLogoutDialogOpen(true)
                }}
              >
                <Text style={[styles.menuText, lightOn ? styles.menuTextLight : styles.menuTextDark]}>
                  {t('auth.logout')}
                </Text>
                <Ionicons name="log-out-outline" size={px.f(24)} color={lightOn ? '#1B6FC2' : Colors.blue} />
              </Pressable>
            </View>
          )}
        </View>
        <ScrollView contentContainerStyle={styles.container}>
          <SectionContainer title="">
            {(companiesStatus === 'idle' || companiesStatus === 'loading') && <ActivityIndicator color={Colors.blue} />}
            {companiesStatus === 'failed' && (
              <StatusNotice
                isDark={isDark}
                variant="error"
                title="Không tải được danh sách công ty"
                description={companiesError ?? 'Vui lòng thử đăng nhập lại sau ít phút.'}
              />
            )}
            {companiesStatus === 'succeeded' && companies.length === 0 && (
              <StatusNotice
                isDark={isDark}
                variant="empty"
                title="Chưa có công ty"
                description="Tài khoản của bạn hiện chưa có công ty nào để chọn."
              />
            )}
            {plantsStatus === 'failed' && (
              <StatusNotice
                isDark={isDark}
                variant="error"
                title="Không tải được danh sách nhà máy"
                description={plantsError ?? 'Vui lòng thử lại sau ít phút.'}
              />
            )}
            {plantsStatus === 'loading' && <ActivityIndicator color={Colors.blue} />}
            {companies.map((c) => {
              const logoUrl = c.logoUrl?.trim()
              const hasBackground = Boolean(logoUrl)
              const cardTextColor = hasBackground || isDark ? '#FFFFFF' : '#111827'
              const cardSubtextColor = hasBackground || isDark ? '#E6ECF2' : '#6B7280'
              return (
                <Pressable
                  key={c.companyId}
                  disabled={plantsStatus === 'loading'}
                  onPress={() => onPress(c.companyId)}
                  style={{ marginBottom: px.v(12) }}
                >
                  <AnimatedCardContainer
                    borderRadius={px.h(14)}
                    backgroundColor={{ dark: '#0F1830', light: '#FFFFFF' }}
                    borderColor={{ dark: 'rgba(255,255,255,0.06)', light: 'rgba(0,0,0,0.06)' }}
                    borderWidth={1}
                    backgroundImage={logoUrl ? { uri: logoUrl } : undefined}
                    showGradient={false}
                  >
                    {hasBackground && <View pointerEvents="none" style={styles.companyImageOverlay} />}
                    <View style={styles.row}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.company, { color: cardTextColor }]} numberOfLines={2}>
                          {c.companyName}
                        </Text>
                        <View style={styles.locationRow}>
                          <Text style={[styles.location, { color: cardSubtextColor }]}>{c.location}</Text>
                          <Ionicons
                            name="location-outline"
                            size={px.f(16)}
                            color={cardTextColor}
                            style={{ marginLeft: px.h(6) }}
                          />
                        </View>
                      </View>
                      <Ionicons name="chevron-forward" size={px.f(25)} color={cardTextColor} />
                    </View>
                  </AnimatedCardContainer>
                </Pressable>
              )
            })}
          </SectionContainer>
        </ScrollView>
        <View style={{ alignItems: 'center', marginVertical: px.v(16) }}>
          <Text style={{ color: lightOn ? '#111827' : '#fff', fontSize: px.f(13) }}>v{appVersion}</Text>
        </View>
      </SafeAreaView>
      <ConfirmDialog
        visible={logoutDialogOpen}
        title={t('auth.logoutConfirmTitle')}
        message={t('auth.logoutConfirmMessage')}
        confirmText={t('auth.logoutConfirmYes')}
        cancelText={t('auth.logoutConfirmNo')}
        destructive
        onCancel={() => setLogoutDialogOpen(false)}
        onConfirm={() => {
          setLogoutDialogOpen(false)
          onLogout().catch(() => {})
        }}
      />
    </TwinkleStars>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    paddingHorizontal: px.h(16),
    paddingTop: px.v(12),
    paddingBottom: px.v(28),
  },
  noticeCard: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    alignItems: 'center',
    borderRadius: px.h(20),
    borderWidth: 1,
    paddingHorizontal: px.h(24),
    paddingVertical: px.v(30),
    marginTop: px.v(16),
    marginBottom: px.v(20),
  },
  noticeCardLight: {
    backgroundColor: Colors.white,
    borderColor: 'rgba(17, 24, 39, 0.08)',
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
  },
  noticeCardDark: {
    backgroundColor: Colors.cardColor,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  noticeIconWrap: {
    width: px.h(56),
    height: px.h(56),
    borderRadius: px.h(28),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: px.v(18),
  },
  noticeTitle: {
    fontSize: px.f(18),
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: px.v(8),
  },
  noticeDescription: {
    fontSize: px.f(14),
    lineHeight: px.f(21),
    textAlign: 'center',
  },
  title: {
    fontSize: px.f(18),
    fontWeight: '700',
    marginBottom: px.v(12),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: px.v(14),
    paddingHorizontal: px.h(12),
  },
  companyImageOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  iconWrap: {
    width: px.h(36),
    height: px.h(36),
    borderRadius: px.h(18),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(123,97,240,0.12)',
    marginRight: px.h(12),
  },
  company: {
    fontSize: px.f(20),
    fontWeight: 'bold',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: px.v(6),
  },
  location: {
    color: '#C7D6E1',
    fontSize: px.m(12),
  },
  header: {
    position: 'absolute',
    top: px.v(8),
    right: px.h(16),
    zIndex: 10,
  },
  userBadge: {
    position: 'absolute',
    top: px.v(10),
    left: px.h(16),
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: px.h(220),
  },
  userText: {
    fontSize: px.f(14),
    fontWeight: '600',
    marginLeft: px.h(6),
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9,
  },
  menu: {
    position: 'absolute',
    top: px.v(36),
    right: 0,
    minWidth: px.h(320),
    minHeight: px.h(160),
    borderRadius: px.h(14),
    paddingVertical: px.v(8),
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 6,
  },
  menuLight: {
    backgroundColor: Colors.white,
    borderColor: 'rgba(17, 24, 39, 0.08)',
  },
  menuDark: {
    backgroundColor: Colors.cardColor,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: px.h(20),
    paddingVertical: px.v(16),
    minHeight: px.h(72),
    gap: px.h(14),
  },
  menuRowPressedLight: {
    backgroundColor: '#F1F5F9',
  },
  menuRowPressedDark: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  menuText: {
    fontSize: px.f(18),
    fontWeight: '600',
  },
  menuTextLight: {
    color: '#1B6FC2',
  },
  menuTextDark: {
    color: Colors.blue,
  },
  toggleTrack: {
    width: px.h(48),
    height: px.v(26),
    borderRadius: px.h(13),
    padding: px.h(3),
    justifyContent: 'center',
  },
  toggleInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  toggleThumb: {
    width: px.h(20),
    height: px.h(20),
    borderRadius: px.h(10),
    backgroundColor: '#FFFFFF',
  },
})
