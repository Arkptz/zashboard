import type { ProxyNodeMetadata } from '@/types'

export type MetadataBadgeTone = 'neutral' | 'warning' | 'error'

export type MetadataBadge = {
  key: string
  label: string
  tone: MetadataBadgeTone
  title: string
}

const normalizeCountry = (code?: string | null) => {
  const trimmed = code?.trim().toUpperCase() ?? ''
  return trimmed.length >= 2 ? trimmed : ''
}

export const buildMetadataSummaryTitle = (meta?: ProxyNodeMetadata): string => {
  if (!meta) return ''

  const parts: string[] = []
  const eu = normalizeCountry(meta.exit_eu_country)
  const ru = normalizeCountry(meta.exit_ru_country)

  if (eu && meta.split_routed_ru && ru) {
    parts.push(`Exit: ${eu} (RU split: ${ru})`)
  } else if (eu) {
    parts.push(`Exit: ${eu}`)
  }

  if (meta.cost_class) {
    if (typeof meta.quota_gb === 'number' && Number.isFinite(meta.quota_gb) && meta.quota_gb > 0) {
      parts.push(`Cost: ${meta.cost_class} (${Math.round(meta.quota_gb)} GB)`)
    } else {
      parts.push(`Cost: ${meta.cost_class}`)
    }
  }

  if (typeof meta.speed_mbps === 'number' && Number.isFinite(meta.speed_mbps) && meta.speed_mbps > 0) {
    parts.push(`Speed: ${meta.speed_mbps.toFixed(1)} Mbps`)
  }

  if (typeof meta.ping_ms === 'number' && Number.isFinite(meta.ping_ms) && meta.ping_ms > 0) {
    parts.push(`Ping: ${Math.round(meta.ping_ms)} ms`)
  }

  if (typeof meta.uplink_score === 'number' && Number.isFinite(meta.uplink_score)) {
    parts.push(`Uplink score: ${meta.uplink_score.toFixed(2)}`)
  }

  if (meta.subscription) {
    parts.push(`Sub: ${meta.subscription}`)
  }

  return parts.join(' · ')
}

export const buildMetadataBadges = (
  meta?: ProxyNodeMetadata,
  compact = false,
): MetadataBadge[] => {
  if (!meta) return []

  const badges: MetadataBadge[] = []
  const summaryTitle = buildMetadataSummaryTitle(meta)
  const eu = normalizeCountry(meta.exit_eu_country)
  const ru = normalizeCountry(meta.exit_ru_country)

  if (eu && meta.split_routed_ru && ru) {
    badges.push({
      key: 'exit',
      label: `${eu}/${ru}`,
      tone: 'warning',
      title: summaryTitle,
    })
  } else if (eu) {
    badges.push({
      key: 'exit',
      label: eu,
      tone: 'neutral',
      title: summaryTitle,
    })
  }

  if (meta.cost_class === 'metered') {
    const q = typeof meta.quota_gb === 'number' && Number.isFinite(meta.quota_gb) && meta.quota_gb > 0
      ? Math.round(meta.quota_gb)
      : 0
    const costLabel = q >= 1000
      ? `LTE ${(q / 1000).toFixed(q % 1000 === 0 ? 0 : 1)}T`
      : q > 0
        ? `${q}G`
        : 'LTE'
    badges.push({
      key: 'cost',
      label: costLabel,
      tone: 'warning',
      title: summaryTitle,
    })
  }

  if (
    !compact &&
    typeof meta.speed_mbps === 'number' &&
    Number.isFinite(meta.speed_mbps) &&
    meta.speed_mbps > 0
  ) {
    badges.push({
      key: 'speed',
      label: `${Math.round(meta.speed_mbps)}M`,
      tone: 'neutral',
      title: summaryTitle,
    })
  }

  if (
    !compact &&
    typeof meta.uplink_score === 'number' &&
    Number.isFinite(meta.uplink_score) &&
    meta.uplink_score < 0
  ) {
    badges.push({
      key: 'uplink',
      label: meta.uplink_score.toFixed(1),
      tone: 'error',
      title: summaryTitle,
    })
  }

  return badges
}

export const buildMetadataSearchText = (meta?: ProxyNodeMetadata): string => {
  if (!meta) return ''

  const tokens: string[] = []
  const eu = normalizeCountry(meta.exit_eu_country)
  const ru = normalizeCountry(meta.exit_ru_country)

  if (eu) tokens.push(eu)
  if (ru) tokens.push(ru)
  if (meta.split_routed_ru) tokens.push('split')
  if (meta.cost_class) tokens.push(meta.cost_class)
  if (meta.cost_class === 'metered') tokens.push('lte')
  if (typeof meta.quota_gb === 'number' && Number.isFinite(meta.quota_gb) && meta.quota_gb > 0) {
    tokens.push(`${Math.round(meta.quota_gb)}g`)
  }
  if (meta.subscription) tokens.push(meta.subscription)

  return tokens.join(' ')
}
