import type { ComponentProps } from 'react'
import { Ionicons } from '@expo/vector-icons'

export type SpecTone = 'amber' | 'emerald' | 'rose' | 'sky' | 'orange' | 'violet' | 'teal'

export interface SpecToneColors {
  accent: string
  rowBg: string
  rowBorder: string
  iconBg: string
  iconBorder: string
  valueColor: string
  unitBg: string
  unitBorder: string
  unitText: string
}

export interface SpecVisual {
  icon: ComponentProps<typeof Ionicons>['name']
  colors: SpecToneColors
}

const DARK_PALETTE: Record<SpecTone, SpecToneColors> = {
  amber: {
    accent: '#FCD34D',
    rowBg: 'rgba(251, 191, 36, 0.08)',
    rowBorder: 'rgba(251, 191, 36, 0.18)',
    iconBg: 'rgba(251, 191, 36, 0.18)',
    iconBorder: 'rgba(252, 211, 77, 0.30)',
    valueColor: '#FCD34D',
    unitBg: 'rgba(251, 191, 36, 0.14)',
    unitBorder: 'rgba(252, 211, 77, 0.26)',
    unitText: '#FDE68A',
  },
  emerald: {
    accent: '#4ADE80',
    rowBg: 'rgba(74, 222, 128, 0.08)',
    rowBorder: 'rgba(74, 222, 128, 0.18)',
    iconBg: 'rgba(34, 197, 94, 0.20)',
    iconBorder: 'rgba(74, 222, 128, 0.30)',
    valueColor: '#4ADE80',
    unitBg: 'rgba(34, 197, 94, 0.14)',
    unitBorder: 'rgba(74, 222, 128, 0.26)',
    unitText: '#86EFAC',
  },
  rose: {
    accent: '#FB7185',
    rowBg: 'rgba(251, 113, 133, 0.08)',
    rowBorder: 'rgba(251, 113, 133, 0.18)',
    iconBg: 'rgba(251, 113, 133, 0.18)',
    iconBorder: 'rgba(251, 113, 133, 0.30)',
    valueColor: '#FDA4AF',
    unitBg: 'rgba(251, 113, 133, 0.14)',
    unitBorder: 'rgba(251, 113, 133, 0.26)',
    unitText: '#FDA4AF',
  },
  sky: {
    accent: '#38BDF8',
    rowBg: 'rgba(56, 189, 248, 0.08)',
    rowBorder: 'rgba(56, 189, 248, 0.18)',
    iconBg: 'rgba(56, 189, 248, 0.18)',
    iconBorder: 'rgba(56, 189, 248, 0.30)',
    valueColor: '#7DD3FC',
    unitBg: 'rgba(56, 189, 248, 0.14)',
    unitBorder: 'rgba(56, 189, 248, 0.26)',
    unitText: '#7DD3FC',
  },
  orange: {
    accent: '#FB923C',
    rowBg: 'rgba(251, 146, 60, 0.08)',
    rowBorder: 'rgba(251, 146, 60, 0.18)',
    iconBg: 'rgba(251, 146, 60, 0.18)',
    iconBorder: 'rgba(251, 146, 60, 0.30)',
    valueColor: '#FDBA74',
    unitBg: 'rgba(251, 146, 60, 0.14)',
    unitBorder: 'rgba(251, 146, 60, 0.26)',
    unitText: '#FDBA74',
  },
  violet: {
    accent: '#A78BFA',
    rowBg: 'rgba(99, 102, 241, 0.10)',
    rowBorder: 'rgba(167, 139, 250, 0.20)',
    iconBg: 'rgba(99, 102, 241, 0.22)',
    iconBorder: 'rgba(167, 139, 250, 0.32)',
    valueColor: '#C4B5FD',
    unitBg: 'rgba(99, 102, 241, 0.16)',
    unitBorder: 'rgba(167, 139, 250, 0.28)',
    unitText: '#C4B5FD',
  },
  teal: {
    accent: '#14B8A6',
    rowBg: 'rgba(20, 184, 166, 0.08)',
    rowBorder: 'rgba(20, 184, 166, 0.18)',
    iconBg: 'rgba(20, 184, 166, 0.18)',
    iconBorder: 'rgba(45, 212, 191, 0.30)',
    valueColor: '#5EEAD4',
    unitBg: 'rgba(20, 184, 166, 0.14)',
    unitBorder: 'rgba(45, 212, 191, 0.26)',
    unitText: '#5EEAD4',
  },
}

const LIGHT_PALETTE: Record<SpecTone, SpecToneColors> = {
  amber: {
    accent: '#D97706',
    rowBg: 'rgba(251, 191, 36, 0.10)',
    rowBorder: 'rgba(217, 119, 6, 0.18)',
    iconBg: '#FEF3C7',
    iconBorder: 'rgba(217, 119, 6, 0.22)',
    valueColor: '#B28800',
    unitBg: '#FEF3C7',
    unitBorder: 'rgba(217, 119, 6, 0.20)',
    unitText: '#92400E',
  },
  emerald: {
    accent: '#16A34A',
    rowBg: 'rgba(22, 163, 74, 0.06)',
    rowBorder: 'rgba(22, 163, 74, 0.15)',
    iconBg: '#DCFCE7',
    iconBorder: 'rgba(22, 163, 74, 0.22)',
    valueColor: '#15803D',
    unitBg: '#DCFCE7',
    unitBorder: 'rgba(22, 163, 74, 0.20)',
    unitText: '#166534',
  },
  rose: {
    accent: '#E11D48',
    rowBg: 'rgba(225, 29, 72, 0.05)',
    rowBorder: 'rgba(225, 29, 72, 0.15)',
    iconBg: '#FEE2E2',
    iconBorder: 'rgba(225, 29, 72, 0.20)',
    valueColor: '#BE123C',
    unitBg: '#FEE2E2',
    unitBorder: 'rgba(225, 29, 72, 0.18)',
    unitText: '#9F1239',
  },
  sky: {
    accent: '#0284C7',
    rowBg: 'rgba(2, 132, 199, 0.06)',
    rowBorder: 'rgba(2, 132, 199, 0.15)',
    iconBg: '#E0F2FE',
    iconBorder: 'rgba(2, 132, 199, 0.22)',
    valueColor: '#0369A1',
    unitBg: '#E0F2FE',
    unitBorder: 'rgba(2, 132, 199, 0.20)',
    unitText: '#0369A1',
  },
  orange: {
    accent: '#EA580C',
    rowBg: 'rgba(234, 88, 12, 0.06)',
    rowBorder: 'rgba(234, 88, 12, 0.15)',
    iconBg: '#FFEDD5',
    iconBorder: 'rgba(234, 88, 12, 0.22)',
    valueColor: '#C2410C',
    unitBg: '#FFEDD5',
    unitBorder: 'rgba(234, 88, 12, 0.20)',
    unitText: '#9A3412',
  },
  violet: {
    accent: '#6366F1',
    rowBg: 'rgba(99, 102, 241, 0.07)',
    rowBorder: 'rgba(99, 102, 241, 0.16)',
    iconBg: '#EEF2FF',
    iconBorder: 'rgba(99, 102, 241, 0.22)',
    valueColor: '#4F46E5',
    unitBg: '#EEF2FF',
    unitBorder: 'rgba(99, 102, 241, 0.20)',
    unitText: '#4338CA',
  },
  teal: {
    accent: '#0D9488',
    rowBg: 'rgba(20, 184, 166, 0.06)',
    rowBorder: 'rgba(13, 148, 136, 0.16)',
    iconBg: '#CCFBF1',
    iconBorder: 'rgba(13, 148, 136, 0.22)',
    valueColor: '#0F766E',
    unitBg: '#CCFBF1',
    unitBorder: 'rgba(13, 148, 136, 0.20)',
    unitText: '#115E59',
  },
}

const FALLBACK_TONES: SpecTone[] = ['sky', 'violet', 'teal', 'emerald', 'amber', 'orange']

const includesAny = (source: string, keywords: string[]) => keywords.some((kw) => source.includes(kw))

export function formatSpecUnit(unit?: string): string {
  if (!unit) return ''
  const trimmed = unit.trim()
  if (!trimmed || trimmed === '-') return ''
  return trimmed.replace(/(km|m)2\b/gi, '$1²').replace(/(km|m)3\b/gi, '$1³')
}

export function parseSpecValueAndUnit(
  rawValue: string,
  rawUnit?: string,
): { displayValue: string; displayUnit: string } {
  const safeValue = String(rawValue ?? '').trim()

  if (rawUnit !== undefined) {
    return {
      displayValue: safeValue,
      displayUnit: formatSpecUnit(rawUnit),
    }
  }

  const trailingMatch = safeValue.match(/^(.*?)\s*\(([^()]+)\)\s*$/)
  if (trailingMatch) {
    const base = trailingMatch[1].trim()
    const candidateUnit = trailingMatch[2].trim()
    const lowerCandidate = candidateUnit.toLowerCase()
    if (
      base.length > 0 &&
      candidateUnit.length > 0 &&
      candidateUnit.length <= 15 &&
      !lowerCandidate.includes('google') &&
      !lowerCandidate.includes('map')
    ) {
      return {
        displayValue: base,
        displayUnit: formatSpecUnit(candidateUnit),
      }
    }
  }

  return {
    displayValue: safeValue,
    displayUnit: '',
  }
}

export function getSpecVisual(
  label: string,
  value: string,
  unit: string,
  index: number,
  isDark: boolean,
): SpecVisual {
  const palette = isDark ? DARK_PALETTE : LIGHT_PALETTE
  const lowerLabel = (label ?? '').toLowerCase()
  const lowerValue = (value ?? '').toLowerCase()
  const lowerUnit = (unit ?? '').toLowerCase()

  let tone: SpecTone
  let icon: ComponentProps<typeof Ionicons>['name']

  // 1. Power / turbines
  if (
    includesAny(lowerLabel, ['phát điện', 'tổ máy', 'công suất', 'điện lượng', 'tuabin', 'máy phát', 'hiệu suất']) ||
    ['mw', 'kw', 'kwh', 'gwh'].includes(lowerUnit)
  ) {
    tone = 'emerald'
    icon = 'flash-outline'
  }
  // 2. Location / geography
  else if (
    includesAny(lowerLabel, ['vị trí', 'địa lý', 'địa điểm', 'google map', 'tỉnh', 'huyện', 'lưu vực', 'sông']) ||
    includesAny(lowerValue, ['google map'])
  ) {
    tone = 'rose'
    icon = 'location-outline'
  }
  // 3. Flood / safety
  else if (includesAny(lowerLabel, ['lũ', 'tràn', 'xả lũ', 'phòng lũ', 'cảnh báo'])) {
    tone = 'orange'
    icon = lowerLabel.includes('mực nước') ? 'rainy-outline' : 'shield-checkmark-outline'
  }
  // 4. Flow rate
  else if (
    includesAny(lowerLabel, ['lưu lượng', 'chạy máy', 'dòng chảy']) ||
    lowerUnit.includes('m3/s') ||
    lowerUnit.includes('m³/s')
  ) {
    tone = 'teal'
    icon = 'speedometer-outline'
  }
  // 5. Reservoir volume
  else if (
    includesAny(lowerLabel, ['dung tích', 'thể tích']) ||
    lowerUnit.includes('m3') ||
    lowerUnit.includes('m³')
  ) {
    tone = 'violet'
    icon = lowerLabel.includes('chết') ? 'layers-outline' : 'cube-outline'
  }
  // 6. Dead water level
  else if (lowerLabel.includes('mực nước') && lowerLabel.includes('chết')) {
    tone = 'amber'
    icon = 'alert-circle-outline'
  }
  // 7. Area / dimensions
  else if (
    includesAny(lowerLabel, ['diện tích', 'chiều cao', 'chiều dài', 'kích thước']) ||
    ['km2', 'km²', 'ha'].includes(lowerUnit)
  ) {
    tone = 'sky'
    icon = 'expand-outline'
  }
  // 8. Water levels / dam
  else if (includesAny(lowerLabel, ['mực nước', 'cao trình', 'cột nước', 'đập', 'hồ'])) {
    tone = 'sky'
    icon = 'water-outline'
  }
  // 9. Dates / milestones
  else if (
    includesAny(lowerLabel, ['khởi công', 'ngày', 'năm', 'hoàn thành', 'vận hành', 'thời gian']) ||
    /^\d{1,2}\/\d{1,2}\/\d{2,4}$/.test(value.trim())
  ) {
    tone = 'amber'
    icon = 'calendar-outline'
  }
  // 10. Fallback
  else {
    tone = FALLBACK_TONES[index % FALLBACK_TONES.length]
    icon = 'information-circle-outline'
  }

  return {
    icon,
    colors: palette[tone],
  }
}
