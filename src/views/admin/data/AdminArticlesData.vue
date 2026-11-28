<template>
  <div class="relative h-full">
    <AdminDataPage
      title="文章数据"
      eyebrow="ARTICLE ANALYTICS"
      description="从发布节奏、分类分布和阅读表现，看看技术文章的整体状态。"
      note="统计范围为已发布文章；内容状态区会额外显示隐藏文章和草稿数量。"
      :refreshing="loading"
      @refresh="loadData"
    >
      <template #actions>
        <span class="data-chip">
          <span class="data-chip-dot"></span>
          内容概览
        </span>
      </template>

      <div v-if="loadError" class="data-error" role="alert">
        <span>{{ loadError }}</span>
        <button type="button" @click="loadData">重新加载</button>
      </div>

      <section class="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <AdminDataMetricCard
          label="已发布文章"
          :value="stats?.published ?? 0"
          unit="篇"
          hint="包含前台显示与隐藏的文章"
          tone="blue"
          :icon="Document"
        />
        <AdminDataMetricCard
          label="总浏览量"
          :value="stats?.totalViews ?? 0"
          unit="次"
          hint="已发布文章累计浏览量"
          tone="violet"
          :icon="View"
        />
        <AdminDataMetricCard
          label="平均浏览量"
          :value="stats?.averageViews ?? 0"
          unit="次"
          hint="总浏览按已发布文章摊平"
          tone="amber"
          :icon="DataLine"
        />
        <AdminDataMetricCard
          label="已通过评论"
          :value="stats?.totalComments ?? 0"
          unit="条"
          hint="已发布文章下的评论"
          tone="sky"
          :icon="ChatDotRound"
        />
      </section>

      <div class="mt-4 grid gap-4 xl:grid-cols-[1.4fr_0.9fr]">
        <AdminDataPanel
          title="近 12 个月发布节奏"
          eyebrow="PUBLISHING RHYTHM"
          description="按文章发布时间汇总每月发布数量"
        >
          <template #aside>
            <span class="data-small-pill">最近 12 个月</span>
          </template>
          <div v-if="hasMonthlyData" class="h-[285px]">
            <StatsChart :option="monthlyOption" aria-label="近 12 个月文章发布数量趋势" />
          </div>
          <AdminDataEmpty
            v-else
            title="还没有发布记录"
            description="发布第一篇文章之后，这里会出现每个月的发布数量。"
          />
        </AdminDataPanel>

        <AdminDataPanel
          title="分类文章分布"
          eyebrow="ARTICLES BY CATEGORY"
          description="已发布文章在不同分类下的数量"
        >
          <div v-if="categoryLegend.length" class="category-chart">
            <div class="category-donut">
              <StatsChart :option="categoryOption" aria-label="各分类文章数量占比环形图" />
              <div class="category-center">
                <span>已发布</span>
                <strong>{{ stats?.published ?? 0 }}</strong>
                <span>篇</span>
              </div>
            </div>
            <div class="category-legend">
              <div v-for="item in categoryLegend" :key="item.name" class="category-row">
                <span class="category-dot" :style="{ backgroundColor: item.color }"></span>
                <span class="category-name">{{ item.name }}</span>
                <b>{{ item.value }}</b>
                <em>{{ item.percent }}%</em>
              </div>
            </div>
          </div>
          <AdminDataEmpty
            v-else
            title="还没有分类数据"
            description="给文章选择分类并发布后，这里会显示分类占比。"
          />
        </AdminDataPanel>
      </div>

      <div class="mt-4 grid gap-4 xl:grid-cols-[0.72fr_1.28fr]">
        <AdminDataPanel
          title="内容状态"
          eyebrow="CONTENT STATUS"
          description="已发布文章和草稿的分布"
        >
          <div class="status-list">
            <div v-for="item in statusItems" :key="item.label" class="status-row">
              <div class="status-head">
                <span class="status-name">
                  <i class="status-dot" :style="{ backgroundColor: item.color }"></i>
                  {{ item.label }}
                </span>
                <b>{{ item.value }} 篇</b>
              </div>
              <div class="status-track">
                <span
                  class="status-bar"
                  :style="{ width: `${item.percent}%`, backgroundColor: item.color }"
                ></span>
              </div>
            </div>
          </div>
          <p class="status-note">隐藏文章仍然算已发布，只是不出现在前台；草稿不会进入公开列表。</p>
        </AdminDataPanel>

        <AdminDataPanel
          title="浏览量最高的文章"
          eyebrow="TOP ARTICLES"
          description="按累计浏览量和评论数排序"
        >
          <template #aside>
            <span class="data-small-pill">Top {{ topItems.length }}</span>
          </template>
          <AdminDataRankList :items="topItems" unit="次" empty-text="还没有可展示的文章数据" />
        </AdminDataPanel>
      </div>
    </AdminDataPage>

    <AdminLoding overlay v-if="loading" text="正在汇总文章数据…" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ChatDotRound, DataLine, Document, View } from '@element-plus/icons-vue'
import type { EChartsCoreOption } from 'echarts/core'
import { graphic } from 'echarts/core'
import { fetchAdminArticleStats, type AdminArticleStats } from '@/api/adminArticleStats'
import AdminLoding from '@/components/common/admin/AdminLoding.vue'
import AdminDataEmpty from '@/components/business/admin/data/AdminDataEmpty.vue'
import AdminDataMetricCard from '@/components/business/admin/data/AdminDataMetricCard.vue'
import AdminDataPage from '@/components/business/admin/data/AdminDataPage.vue'
import AdminDataPanel from '@/components/business/admin/data/AdminDataPanel.vue'
import AdminDataRankList from '@/components/business/admin/data/AdminDataRankList.vue'
import StatsChart from '@/components/business/Stats/StatsChart.vue'
import { useAdminChartTheme } from '@/composables/useAdminChartTheme'
import { categoryChartColor } from '@/utils/adminDataColors'
import { formatDate } from '@/utils/date'

const stats = ref<AdminArticleStats | null>(null)
const loading = ref(true)
const loadError = ref('')

const { reduceMotion, chartSurface, axisLabelColor, splitLineColor, tooltipStyle } =
  useAdminChartTheme()

const hasMonthlyData = computed(() => Boolean(stats.value?.monthly.some((item) => item.count > 0)))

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

const statusItems = computed(() => {
  const status = stats.value?.status
  const values = [
    { label: '前台可见', value: status?.visible ?? 0, color: '#3b82f6' },
    { label: '已发布隐藏', value: status?.hidden ?? 0, color: '#f59e0b' },
    { label: '草稿', value: status?.drafts ?? 0, color: '#94a3b8' },
  ]
  const max = Math.max(1, ...values.map((item) => item.value))
  return values.map((item) => ({
    ...item,
    percent: Math.max(item.value > 0 ? 4 : 0, Math.round((item.value / max) * 100)),
  }))
})

const topItems = computed(() =>
  (stats.value?.topArticles ?? []).map((item) => ({
    id: item.id,
    label: item.title,
    value: item.viewCount,
    meta: `${item.commentCount} 条评论 · ${
      item.publishedAt ? formatDate(item.publishedAt, false) : '未记录发布时间'
    }`,
    to: item.slug ? `/detail?slug=${encodeURIComponent(item.slug)}` : `/detail?id=${item.id}`,
  })),
)

const monthlyOption = computed<EChartsCoreOption>(() => ({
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
      return `<div style="font-size:11px;color:#94a3b8">${point?.axisValue ?? ''}</div><div style="margin-top:4px;font-size:14px;font-weight:600">发布 ${point?.data ?? 0} 篇</div>`
    },
  },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: (stats.value?.monthly ?? []).map((item) => item.label),
    axisLine: { lineStyle: { color: 'rgba(148,163,184,0.24)' } },
    axisTick: { show: false },
    axisLabel: { color: axisLabelColor.value, fontSize: 10, margin: 12, interval: 1 },
  },
  yAxis: {
    type: 'value',
    minInterval: 1,
    splitNumber: 4,
    axisLabel: { color: axisLabelColor.value, fontSize: 10.5 },
    splitLine: { lineStyle: { color: splitLineColor.value, type: 'dashed' } },
  },
  series: [
    {
      name: '发布文章',
      type: 'line',
      data: (stats.value?.monthly ?? []).map((item) => item.count),
      smooth: 0.35,
      showSymbol: false,
      symbol: 'circle',
      symbolSize: 7,
      lineStyle: {
        width: 3,
        color: new graphic.LinearGradient(0, 0, 1, 0, [
          { offset: 0, color: '#60a5fa' },
          { offset: 1, color: '#8b5cf6' },
        ]),
      },
      itemStyle: { color: '#3b82f6', borderColor: chartSurface.value, borderWidth: 2 },
      areaStyle: {
        color: new graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(59,130,246,0.2)' },
          { offset: 1, color: 'rgba(59,130,246,0)' },
        ]),
      },
      emphasis: { focus: 'series' },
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
    formatter: '{b}<br/>{c} 篇 · {d}%',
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
    const result = await fetchAdminArticleStats()
    if (current !== requestId) return
    stats.value = result
  } catch (error) {
    if (current !== requestId) return
    console.error('[adminArticlesData] 加载文章数据失败', error)
    loadError.value = '文章数据加载失败了，请稍后重试。'
  } finally {
    if (current === requestId) loading.value = false
  }
}

onMounted(() => {
  void loadData()
})
</script>

<style scoped>
.data-chip {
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

.data-chip-dot {
  height: 6px;
  width: 6px;
  border-radius: 999px;
  background: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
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
  grid-template-columns: minmax(160px, 1fr) minmax(140px, 0.9fr);
  align-items: center;
  gap: 6px;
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
  min-width: 0;
  flex-direction: column;
  gap: 6px;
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

.status-list {
  display: flex;
  flex-direction: column;
  gap: 13px;
  margin-top: 6px;
}

.status-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #7b8da0;
  font-size: 10.5px;
}

.status-name {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.status-dot {
  height: 6px;
  width: 6px;
  border-radius: 999px;
}

.status-head b {
  color: #53677d;
  font-size: 10px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.status-track {
  height: 6px;
  margin-top: 6px;
  overflow: hidden;
  border-radius: 999px;
  background: #eef3f9;
}

.status-bar {
  display: block;
  height: 100%;
  border-radius: inherit;
  animation: status-grow 0.9s cubic-bezier(0.22, 0.61, 0.36, 1) both;
}

.status-note {
  margin-top: 15px;
  border-top: 1px dashed #edf2f8;
  padding-top: 10px;
  color: #a0adbb;
  font-size: 9.5px;
  line-height: 1.7;
}

.dark .data-chip,
.dark .data-small-pill {
  border-color: #26384f;
  background: rgba(17, 28, 44, 0.65);
  color: #8398ae;
}

.dark .data-error {
  border-color: rgba(245, 158, 11, 0.28);
  background: rgba(120, 53, 15, 0.2);
  color: #fcd34d;
}

.dark .category-center span,
.dark .category-row em,
.dark .status-note {
  color: #64748b;
}

.dark .category-center strong,
.dark .status-head b {
  color: #dbe6f2;
}

.dark .category-row,
.dark .status-head {
  color: #8093a8;
}

.dark .category-row b {
  color: #a9b9ca;
}

.dark .status-track {
  background: #162337;
}

.dark .status-note {
  border-color: #1c2a3d;
}

@keyframes status-grow {
  from {
    width: 0;
  }
}

@media (max-width: 640px) {
  .category-chart {
    grid-template-columns: minmax(0, 1fr);
  }

  .category-donut {
    height: 210px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .status-bar {
    animation: none;
  }
}
</style>
