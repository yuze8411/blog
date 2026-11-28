import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * 后台数据页的图表主题。
 * 与站点主题保持一致：<html class="dark"> 变化时重新计算坐标轴、提示框和背景色。
 */
export function useAdminChartTheme() {
  const isDark = ref(
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark'),
  )
  let observer: MutationObserver | null = null

  function syncTheme() {
    isDark.value = document.documentElement.classList.contains('dark')
  }

  onMounted(() => {
    syncTheme()
    observer = new MutationObserver(syncTheme)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    observer = null
  })

  const reduceMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const chartSurface = computed(() => (isDark.value ? '#0f1a2a' : '#ffffff'))
  const axisLabelColor = computed(() => (isDark.value ? '#7c8da3' : '#94a3b8'))
  const splitLineColor = computed(() =>
    isDark.value ? 'rgba(148, 163, 184, 0.12)' : 'rgba(148, 163, 184, 0.16)',
  )

  const tooltipStyle = computed(() => ({
    backgroundColor: isDark.value ? 'rgba(15, 23, 42, 0.96)' : 'rgba(255, 255, 255, 0.98)',
    borderColor: isDark.value ? 'rgba(148, 163, 184, 0.24)' : 'rgba(203, 213, 225, 0.9)',
    borderWidth: 1,
    padding: [10, 14] as [number, number],
    textStyle: {
      color: isDark.value ? '#e2e8f0' : '#334155',
      fontSize: 12,
    },
    extraCssText:
      'box-shadow:0 16px 38px -18px rgba(15,23,42,0.35);border-radius:12px;backdrop-filter:blur(8px);',
  }))

  return {
    isDark,
    reduceMotion,
    chartSurface,
    axisLabelColor,
    splitLineColor,
    tooltipStyle,
  }
}
