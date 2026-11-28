<template>
  <div class="relative h-full">
    <AdminDataPage
      title="访问统计"
      eyebrow="VISIT ANALYTICS"
      description="从文章累计浏览到每日页面访问，看看站点最近的热度变化。"
      note="总浏览量为文章浏览量总和；今日和近 7 天访问从执行 sql.text 第 15 段后开始累计。"
      :refreshing="loading"
      @refresh="loadData"
    >
      <template #actions>
        <span class="data-live-pill">
          <span class="data-live-dot"></span>
          实时读取
        </span>
      </template>

      <div v-if="loadError" class="data-error" role="alert">
        <span>{{ loadError }}</span>
        <button type="button" @click="loadData">重新加载</button>
      </div>

      <section class="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <AdminDataMetricCard
          label="总浏览量"
          :value="stats?.totalViews ?? 0"
          unit="次"
          hint="文章累计被浏览的次数"
          tone="blue"
          :icon="View"
        />
        <AdminDataMetricCard
          label="今日访问"
          :value="stats?.todayVisits ?? 0"
          unit="次"
          hint="今天进入公开页面的次数"
          tone="violet"
          :icon="Clock"
        />
        <AdminDataMetricCard
          label="近 7 天访问"
          :value="stats?.weekVisits ?? 0"
          unit="次"
          hint="最近一周的页面访问"
          tone="amber"
          :icon="DataLine"
        />
        <AdminDataMetricCard
          label="平均每篇浏览"
          :value="stats?.averageViews ?? 0"
          unit="次"
          hint="总浏览按前台可见文章摊平"
          tone="sky"
          :icon="Document"
        />
      </section>

      <div class="mt-4 grid gap-4 xl:grid-cols-[1.5fr_0.9fr]">
        <AdminDataPanel
          title="最近 14 天访问"
          eyebrow="DAILY TRAFFIC"
          description="按每天的公开页面访问次数统计"
        >
          <template #aside>
            <span class="data-small-pill">最近 14 天</span>
          </template>

          <div v-if="hasDailyData" class="h-[292px]">
            <StatsChart :option="dailyOption" aria-label="最近 14 天站点每日访问趋势" />
          </div>
          <AdminDataEmpty
            v-else
            :title="stats?.dailyAvailable ? '访问记录还在累计中' : '每日访问表还没有准备好'"
            :description="
              stats?.dailyAvailable
                ? '部署新版后，前台每次进入公开页面都会记一次访问，过几天就能看到趋势了。'
                : '请在 Supabase 执行 sql.text 第 15 段，访问记录才能开始累计。'
            "
          />
        </AdminDataPanel>

        <AdminDataPanel
          title="分类浏览分布"
          eyebrow="VIEWS BY CATEGORY"
          description="各分类文章累计被浏览的占比"
        >
          <div v-if="categoryTotal > 0" class="category-chart">
            <div class="category-donut">
              <StatsChart :option="categoryOption" aria-label="各分类文章浏览量占比环形图" />
              <div class="category-center">
                <span>累计浏览</span>
                <strong>{{ stats?.totalViews ?? 0 }}</strong>
                <span>次</span>
              </div>
            </div>
            <div class="category-legend">
              <div v-for="(item, index) in categoryLegend" :key="item.name" class="category-row">
                <span class="category-dot" :style="{ backgroundColor: item.color }"></span>
                <span class="category-name">{{ item.name }}</span>
                <b>{{ item.value.toLocaleString('zh-CN') }}</b>
                <em>{{ item.percent }}%</em>
              </div>
            </div>
          </div>
          <AdminDataEmpty
            v-else
            title="还没有分类浏览数据"
            description="文章开始有浏览量之后，这里会显示各分类的占比。"
          />
        </AdminDataPanel>
      </div>

      <AdminDataPanel
        class="mt-4"
        title="浏览量最高的文章"
        eyebrow="TOP ARTICLES"
        description="按文章累计浏览量排序"
      >
        <template #aside>
          <span class="data-small-pill">Top {{ topItems.length }}</span>
        </template>
        <AdminDataRankList :items="topItems" unit="次" empty-text="还没有可展示的文章浏览数据" />
      </AdminDataPanel>
    </AdminDataPage>

    <AdminLoding overlay v-if="loading" text="正在汇总访问数据…" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Clock, DataLine, Document, View } from '@element-plus/icons-vue'
import type { EChartsCoreOption } from 'echarts/core'
import { graphic } from 'echarts/core'
import { fetchAdminVisitStats, type AdminVisitStats } from '@/api/adminVisits'
import AdminLoding from '@/components/common/admin/AdminLoding.vue'
import AdminDataEmpty from '@/components/business/admin/data/AdminDataEmpty.vue'
import AdminDataMetricCard from '@/components/business/admin/data/AdminDataMetricCard.vue'
import AdminDataPage from '@/components/business/admin/data/AdminDataPage.vue'
import AdminDataPanel from '@/components/business/admin/data/AdminDataPanel.vue'
import AdminDataRankList from '@/components/business/admin/data/AdminDataRankList.vue'
import StatsChart from '@/components/business/Stats/StatsChart.vue'
import { useAdminChartTheme } from '@/composables/useAdminChartTheme'
import { categoryChartColor } from '@/utils/adminDataColors'

const stats = ref<AdminVisitStats | null>(null)
const loading = ref(true)
const loadError = ref('')

const { reduceMotion, chartSurface, axisLabelColor, splitLineColor, tooltipStyle } =
  useAdminChartTheme()

const hasDailyData = computed(() => Boolean(stats.value?.daily.some((day) => day.count > 0)))
const categoryTotal = computed(() =>
  (stats.value?.categories ?? []).reduce((total, item) => total + item.value, 0),
)

const categoryLegend = computed(() =>
  (stats.value?.categories ?? []).map((item) => ({
    ...item,
    color: categoryChartColor(item.name),
    percent: categoryTotal.value > 0 ? Math.round((item.value / categoryTotal.value) * 100) : 0,
  })),
)

const topItems = computed(() =>
  (stats.value?.topArticles ?? []).map((item) => ({
    id: item.id,
    label: item.title,
    value: item.viewCount,
    to: item.slug ? `/detail?slug=${encodeURIComponent(item.slug)}` : `/detail?id=${item.id}`,
  })),
)

const dailyOption = computed<EChartsCoreOption>(() => ({
  backgroundColor: 'transparent',
  animation: !reduceMotion,
  animationDuration: 1100,
  animationEasing: 'cubicOut',
  grid: { left: 4, right: 18, top: 30, bottom: 0, containLabel: true },
  tooltip: {
    trigger: 'axis',
    confine: true,
    ...tooltipStyle.value,
    axisPointer: {
      type: 'line',
      lineStyle: { color: 'rgba(59,130,246,0.32)', width: 1 },
    },
    formatter: (params: unknown) => {
      const list = Array.isArray(params) ? (params as { axisValue?: string; data?: number }[]) : []
      const point = list[0]
      return `<div style="font-size:11px;color:#94a3b8">${point?.axisValue ?? ''}</div><div style="margin-top:4px;font-size:14px;font-weight:600">访问 ${point?.data ?? 0} 次</div>`
    },
  },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: (stats.value?.daily ?? []).map((day) => day.label),
    axisLine: {
      lineStyle: { color: 'rgba(148,163,184,0.24)' },
    },
    axisTick: { show: false },
    axisLabel: { color: axisLabelColor.value, fontSize: 10.5, margin: 12 },
  },
  yAxis: {
    type: 'value',
    splitNumber: 4,
    minInterval: 1,
    axisLabel: { color: axisLabelColor.value, fontSize: 10.5 },
    splitLine: { lineStyle: { color: splitLineColor.value, type: 'dashed' } },
  },
  series: [
    {
      name: '访问量',
      type: 'line',
      data: (stats.value?.daily ?? []).map((day) => day.count),
      smooth: 0.42,
      showSymbol: false,
      symbol: 'circle',
      symbolSize: 7,
      lineStyle: {
        width: 3,
        color: new graphic.LinearGradient(0, 0, 1, 0, [
          { offset: 0, color: '#60a5fa' },
          { offset: 1, color: '#8b5cf6' },
        ]),
        shadowBlur: 14,
        shadowColor: 'rgba(59,130,246,0.2)',
      },
      itemStyle: { color: '#3b82f6', borderColor: chartSurface.value, borderWidth: 2 },
      areaStyle: {
        color: new graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(59,130,246,0.2)' },
          { offset: 1, color: 'rgba(59,130,246,0)' },
        ]),
      },
      emphasis: { focus: 'series' },
      animationDelay: (index: number) => index * 32,
    },
  ],
}))

const categoryOption = computed<EChartsCoreOption>(() => ({
  backgroundColor: 'transparent',
  animation: !reduceMotion,
  tooltip: {
    trigger: 'item',
    confine: true,
    ...tooltipStyle.value,
    formatter: '{b}<br/>{c} 次 · {d}%',
  },
  series: [
    {
      type: 'pie',
      radius: ['53%', '77%'],
      center: ['50%', '50%'],
      startAngle: 96,
      itemStyle: {
        borderColor: chartSurface.value,
        borderWidth: 3,
        borderRadius: 6,
      },
      label: { show: false },
      labelLine: { show: false },
      emphasis: {
        scale: true,
        scaleSize: 7,
        itemStyle: {
          shadowBlur: 20,
          shadowColor: 'rgba(15,23,42,0.16)',
        },
      },
      animationType: 'scale',
      animationEasing: 'elasticOut',
      animationDuration: 850,
      data: categoryLegend.value.map((item) => ({
        name: item.name,
        value: item.value,
        itemStyle: { color: item.color },
      })),
    },
  ],
}))

let requestId = 0

async function loadData() {
  const current = ++requestId
  loading.value = true
  loadError.value = ''

  try {
    const result = await fetchAdminVisitStats()
    if (current !== requestId) return
    stats.value = result
  } catch (error) {
    if (current !== requestId) return
    console.error('[adminVisits] 加载访问统计失败', error)
    loadError.value = '访问数据加载失败了，请稍后重试。'
  } finally {
    if (current === requestId) loading.value = false
  }
}

onMounted(() => {
  void loadData()
})
</script>

<style scoped>
.data-live-pill {
  display: inline-flex;
  height: 32px;
  align-items: center;
  gap: 6px;
  border: 1px solid #e3ebf4;
  border-radius: 9px;
  padding: 0 10px;
  background: #fbfdff;
  color: #7b8da0;
  font-size: 10.5px;
}

.data-live-dot {
  height: 6px;
  width: 6px;
  border-radius: 999px;
  background: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.12);
}

.data-small-pill {
  border: 1px solid #e7edf5;
  border-radius: 999px;
  padding: 3px 9px;
  background: #fbfdff;
  color: #99a8b8;
  font-size: 9.5px;
}

.data-error {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 14px;
  border: 1px solid #fde68a;
  border-radius: 11px;
  padding: 9px 12px;
  background: #fffbeb;
  color: #b45309;
  font-size: 11px;
}

.data-error button {
  border: 1px solid rgba(180, 83, 9, 0.24);
  border-radius: 999px;
  padding: 2px 10px;
  background: transparent;
  color: inherit;
  font-size: 10px;
}

.category-chart {
  display: grid;
  grid-template-columns: minmax(170px, 1fr) minmax(150px, 0.9fr);
  align-items: center;
  gap: 8px;
}

.category-donut {
  position: relative;
  height: 216px;
}

.category-center {
  position: absolute;
  top: 50%;
  left: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.category-center span {
  color: #9aa8b7;
  font-size: 9px;
}

.category-center strong {
  margin: 1px 0;
  color: #2f4358;
  font-family: 'huoxie', sans-serif;
  font-size: 24px;
  font-weight: normal;
  font-variant-numeric: tabular-nums;
}

.category-legend {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.category-row {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #7b8da0;
  font-size: 10px;
}

.category-dot {
  height: 6px;
  width: 6px;
  flex-shrink: 0;
  border-radius: 999px;
}

.category-name {
  min-width: 0;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.category-row b {
  color: #53677d;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.category-row em {
  width: 28px;
  color: #a4b1bf;
  font-size: 9px;
  font-style: normal;
  text-align: right;
}

.dark .data-live-pill,
.dark .data-small-pill {
  border-color: #26384f;
  background: rgba(17, 28, 44, 0.65);
  color: #8398ae;
}

.dark .data-live-dot {
  background: #6ee7b7;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.14);
}

.dark .data-error {
  border-color: rgba(245, 158, 11, 0.28);
  background: rgba(120, 53, 15, 0.2);
  color: #fcd34d;
}

.dark .category-center span,
.dark .category-row em {
  color: #64748b;
}

.dark .category-center strong {
  color: #dbe6f2;
}

.dark .category-row {
  color: #8093a8;
}

.dark .category-row b {
  color: #a9b9ca;
}

@media (max-width: 640px) {
  .category-chart {
    grid-template-columns: minmax(0, 1fr);
  }

  .category-donut {
    height: 210px;
  }
}
</style>
