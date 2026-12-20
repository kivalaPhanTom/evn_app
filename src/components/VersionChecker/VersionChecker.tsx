import React, { useEffect, useRef, useState } from 'react'
import {
  AppState,
  AppStateStatus,
  Linking,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
//import { appVersion } from '@/core/utils/deviceInfo'
import { checkAppVersion, extractVersionResult } from '@/core/service/version.service'
import GradientButton from '../GradientButton/GradientButton.component'
import { px } from '@/core/utils/scale'
import { Colors } from '@/core/constants/colors'
import { useAppTheme } from '@/core/hooks/use-app-theme'
import { Toast } from 'toastify-react-native'
import Constants from 'expo-constants'

const DEFAULT_STORE_URL = {
  ios: 'https://apps.apple.com/us/app/hpp-genco3-app/id6757728059',
  android: 'https://play.google.com/store/apps/details?id=com.genco3.hppgenco3',
}

const VersionChecker: React.FC = () => {
  const [visible, setVisible] = useState(false)
  const [payload, setPayload] = useState<any>(null)
  const appState = useRef(AppState.currentState)
  const isDark = useAppTheme() === 'dark'
  const appVersion = Constants.expoConfig?.version ?? ''
  console.log('App Version:', appVersion)
  const doCheck = async () => {
    try {
      const platform = Platform.OS === 'ios' ? 'ios' : 'android'
      const res = await checkAppVersion(platform, appVersion)
      console.log("APPVER", res);
      const result = extractVersionResult(res)
      console.log("APPVER2", result);
      if (result && result.forceUpdate) {
        setPayload(result)
        setVisible(true)
      }
    } catch (e) {
      console.error('checkAppVersion failed:', e)
    }
  }
  useEffect(() => {
    // initial check
    void doCheck()

    const subscription = AppState.addEventListener(
      'change',
      (nextState: AppStateStatus) => {
        if (
          appState.current.match(/inactive|background/) &&
          nextState === 'active'
        ) {
          void doCheck()
        }
        appState.current = nextState
      }
    )

    return () => subscription.remove()
  }, [])

  const openStore = async () => {
    const platform = Platform.OS === 'ios' ? 'ios' : 'android'

    const link = payload?.storeUrl?.[platform] || DEFAULT_STORE_URL[platform]

    if (!link) {
      Toast.error('Không tìm thấy liên kết cập nhật. Vui lòng vào cửa hàng ứng dụng để cập nhật.')
      return
    }

    try {
      await Linking.openURL(link)
    } catch (error) {
      console.warn('Failed to open store URL:', error)
      Toast.error('Không mở được cửa hàng ứng dụng. Vui lòng cài đặt bản cập nhật thủ công.')
    }
  }

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={[styles.box, isDark ? styles.boxDark : styles.boxLight]}>
          <Text style={[styles.message, isDark ? styles.messageDark : styles.messageLight]}>
            {payload?.message || 'Ứng dụng đã có phiên bản mới.\nVui lòng tải phiên bản mới để tiếp tục.'}
          </Text>
          <View style={styles.actions}>
            <GradientButton
              title={'CẬP NHẬT'}
              onPress={openStore}
              gradientColors={['#0EA5E9', '#06B6D4']}
              borderColor={{ light: '#06B6D4', dark: '#06B6D4' }}
              height={px.h(72)}
              style={styles.updateBtn}
            />
          </View>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  box: {
    width: '86%',
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
  },
  boxDark: {
    backgroundColor: Colors.cardColor,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  boxLight: {
    backgroundColor: Colors.white,
    borderColor: 'rgba(17,24,39,0.08)',
  },
  message: { fontSize: 14, marginVertical: 20 },
  messageDark: { color: '#d1d5db' },
  messageLight: { color: '#374151' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end' },
  updateBtn: {
    marginTop: px.v(14),
    // shadow for button
    shadowColor: Colors.black,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
})

export default VersionChecker
