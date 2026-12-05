<template>
  <div class="flex shrink-0 items-center">
    <ProxyIcon
      v-if="icon"
      :icon="icon"
      :margin="iconMargin"
      :size="iconSize"
    />
    <HighlightText
      v-if="filter"
      :text="name"
      :filter="filter"
    />
    <template v-else>{{ name }}</template>
    <span
      v-if="dialerProxy"
      class="ml-1 inline-flex shrink-0 items-center gap-1 text-[0.85em] opacity-80"
    >
      <span class="italic">via</span>
      <HighlightText
        v-if="filter"
        :text="dialerProxy"
        :filter="filter"
      />
      <template v-else>{{ dialerProxy }}</template>
    </span>
    <span
      v-for="badge in headerBadges"
      :key="badge.key"
      :title="badge.title"
      :class="[
        'ml-1 shrink-0 rounded px-1 py-px text-[10px] leading-none font-medium tracking-tight tabular-nums',
        badge.tone === 'warning'
          ? 'bg-warning/20 text-warning'
          : 'bg-base-300 text-base-content/75',
      ]"
    >
      {{ badge.label }}
    </span>
  </div>
</template>

<script setup lang="ts">
import HighlightText from '@/components/common/HighlightText.vue'
import { proxyMap } from '@/assembly/proxies'
import { buildMetadataBadges } from '@/helper/node-metadata'
import { computed } from 'vue'
import ProxyIcon from './ProxyIcon.vue'

const props = withDefaults(
  defineProps<{
    name: string
    iconSize?: number
    iconMargin?: number
    filter?: string
  }>(),
  {
    iconSize: 16,
    iconMargin: 4,
    filter: '',
  },
)

const node = computed(() => proxyMap.value[props.name])
const icon = computed(() => {
  return node.value?.icon
})
const dialerProxy = computed(() => {
  return node.value?.['dialer-proxy']
})
const headerBadges = computed(() => buildMetadataBadges(node.value?.metadata, true))
</script>
