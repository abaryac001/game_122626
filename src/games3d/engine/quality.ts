import { useMemo } from 'react'
import type { QualityTier } from '../types'

export function detectQuality(): QualityTier {
  if (typeof navigator === 'undefined') return 'high'
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
  const cores = navigator.hardwareConcurrency ?? 4
  const mobile = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)
  if (mobile || (mem !== undefined && mem <= 4) || cores <= 4) return 'low'
  if (mem !== undefined && mem <= 8) return 'medium'
  return 'high'
}

export function dprFor(tier: QualityTier): [number, number] {
  switch (tier) {
    case 'low':
      return [0.75, 1]
    case 'medium':
      return [1, 1.5]
    case 'high':
      return [1.5, 2]
  }
}

/** Hook returning the active quality tier (auto-detected). */
export function useQuality(): QualityTier {
  return useMemo(detectQuality, [])
}
