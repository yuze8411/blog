<template>
  <div class="relative h-full">
    <AdminDataPage
      title="评论数据"
      eyebrow="COMMENT ANALYTICS"
      description="把文章评论和随笔评论放在一起，看看最近的互动节奏和审核状态。"
      :note="pageNote"
      :refreshing="loading"
      @refresh="loadData"
    >
      <template #actions>
        <span class="data-chip">
          <span class="data-chip-dot"></span>
          互动概览
        </span>
      </template>

      <div v-if="loadError" class="data-error" role="alert">
        <span>{{ loadError }}</span>
        <button type="button" @click="loadData">重新加载</button>
      </div>

      <section class="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <AdminDataMetricCard
          label="文章评论"
          :value="stats?.articleTotal ?? 0"
          unit="条"
          hint="挂在文章下的全部评论"
          tone="blue"
          :icon="ChatDotRound"
        />
        <AdminDataMetricCard
          label="随笔评论"
          :value="stats?.essayTotal ?? 0"
          unit="条"
          hint="随笔评论区单独统计"
          tone="violet"
          :icon="Comment"
        />
        <AdminDataMetricCard
          label="待审核"
          :value="stats?.pendingTotal ?? 0"
          unit="条"
          hint="需要博主处理的新评论"
          tone="amber"
          :icon="Clock"
        />
        <AdminDataMetricCard
          label="今日新增"
          :value="stats?.todayTotal ?? 0"
          unit="条"
          hint="今天收到的全部评论"
          tone="rose"
          :icon="DataLine"
        />
      </section>

      <div class="mt-4 grid gap-4 xl:grid-cols-[1.4fr_0.9fr]">
        <AdminDataPanel
          title="最近 14 天评论节奏"
          eyebrow="COMMENT TREND"
          description="文章评论和随笔评论每天的新增数量"
        >
          <template #aside>
            <span class="data-small-pill">最近 14 天</span>
          </template>
          <div v-if="hasTrendData" class="h-[292px]">
            <StatsChart :option="trendOption" aria-label="最近 14 天文章与随笔评论新增趋势" />
          </div>
          <AdminDataEmpty
            v-else
            title="最近还没有新的评论"
            description="等读者留下第一条评论后，这里会开始出现趋势。"
          />
        </AdminDataPanel>

        <AdminDataPanel
          title="审核状态分布"
          eyebrow="STATUS MIX"
          description="文章评论与随笔评论合并统计"
        >
          <div v-if="statusTotal > 0" class="status-chart">
            <div class="status-donut">
              <StatsChart :option="statusOption" aria-label="评论审核状态占比环形图" />
              <div class="status-center">
                <span>全部评论</span>
                <strong>{{ statusTotal }}</strong>
                <span>条</span>
              </div>
            </div>
            <div class="status-legend">
              <div v-for="item in statusLegend" :key="item.name" class="status-legend-row">
                <span class="status-dot" :style="{ backgroundColor: item.color }"></span>
                <span class="status-name">{{ item.name }}</span>
                <b>{{ item.value }}</b>
                <em>{{ item.percent }}%</em>
              </div>
            </div>
          </div>
          <AdminDataEmpty
            v-else
            title="还没有评论数据"
            description="文章和随笔收到评论后，这里会显示审核状态。"
          />
        </AdminDataPanel>
      </div>

      <div class="mt-4 grid gap-4 xl:grid-cols-[1.18fr_0.82fr]">
        <AdminDataPanel
          title="最近评论"
          eyebrow="RECENT COMMENTS"
          description="文章评论和随笔评论的最新动态"
        >
          <div v-if="recentComments.length" class="recent-list">
            <div v-for="item in recentComments" :key="item.id" class="recent-item">
              <span class="recent-type" :class="item.type === 'essay' ? 'is-essay' : 'is-article'">
                {{ item.type === 'essay' ? '随笔' : '文章' }}
              </span>
              <div class="min-w-0 flex-1">
                <div class="recent-head">
                  <span class="recent-name">{{ item.nickname }}</span>
                  <span class="recent-status" :class="`is-${item.status}`">
                    {{ statusText(item.status) }}
                  </span>
                  <time class="recent-time">{{ formatDate(item.createdAt) }}</time>
                </div>
                <p class="recent-content">{{ item.content }}</p>
                <p class="recent-target">来自《{{ item.targetTitle }}》</p>
              </div>
            </div>
          </div>
          <AdminDataEmpty
            v-else
            title="还没有评论"
            description="评论出现后，这里会展示最新几条内容。"
          />
        </AdminDataPanel>

        <AdminDataPanel
          title="评论最多的文章"
          eyebrow="TOP ARTICLES"
          description="按已通过的文章评论数排序"
        >
          <template #aside>
            <span class="data-small-pill">Top {{ topItems.length }}</span>
          </template>
          <AdminDataRankList :items="topItems" unit="条" empty-text="还没有文章评论数据" />
        </AdminDataPanel>
      </div>
    </AdminDataPage>

    <AdminLoding overlay v-if="loading" text="正在汇总评论数据…" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ChatDotRound, Clock, Comment, DataLine } from '@element-plus/icons-vue'
import type { EChartsCoreOption } from 'echarts/core'
import { graphic } from 'echarts/core'
import {
  fetchAdminCommentStats,
  type AdminCommentStats,
  type SimpleCommentStatus,
} from '@/api/adminCommentStats'
import AdminLoding from '@/components/common/admin/AdminLoding.vue'
import AdminDataEmpty from '@/components/business/admin/data/AdminDataEmpty.vue'
import AdminDataMetricCard from '@/components/business/admin/data/AdminDataMetricCard.vue'
import AdminDataPage from '@/components/business/admin/data/AdminDataPage.vue'
import AdminDataPanel from '@/components/business/admin/data/AdminDataPanel.vue'
import AdminDataRankList from '@/components/business/admin/data/AdminDataRankList.vue'
import StatsChart from '@/components/business/Stats/StatsChart.vue'
import { useAdminChartTheme } from '@/composables/useAdminChartTheme'
import { formatDate } from '@/utils/date'

const stats = ref<AdminCommentStats | null>(null)
const loading = ref(true)
const loadError = ref('')

const { reduceMotion, chartSurface, axisLabelColor, splitLineColor, tooltipStyle } =
  useAdminChartTheme()

const hasTrendData = computed(() =>
  Boolean(stats.value?.daily.some((day) => day.article > 0 || day.essay > 0)),
)

const statusTotal = computed(() =>
  stats.value
    ? stats.value.approvedTotal + stats.value.pendingTotal + stats.value.rejectedTotal
    : 0,
)

const statusLegend = computed(() => {
  const source = stats.value
  const values = [
    { name: '已通过', value: source?.approvedTotal ?? 0, color: '#10b981' },
    { name: '待审核', value: source?.pendingTotal ?? 0, color: '#f59e0b' },
    { name: '未通过', value: source?.rejectedTotal ?? 0, color: '#f43f5e' },
  ]
  return values.map((item) => ({
    ...item,
    percent: statusTotal.value > 0 ? Math.round((item.value / statusTotal.value) * 100) : 0,
  }))
})

const recentComments = computed(() => stats.value?.recentComments ?? [])

const topItems = computed(() =>
  (stats.value?.topArticles ?? []).map((item) => ({
    id: item.id,
    label: item.title,
    value: item.count,
    to: item.slug ? `/detail?slug=${encodeURIComponent(item.slug)}` : undefined,
  })),
)

const pageNote = computed(() => {
  if (stats.value && !stats.value.essayAvailable) {
    return '随笔评论表暂时不可用，随笔部分先按 0 展示；请确认 Supabase 已执行 sql.text 第 13 段。'
  }
  return '评论数据同时包含 article comments 与 essay_comments；趋势按本地日期统计。'
})

function statusText(status: SimpleCommentStatus) {
  if (status === 'approved') return '已通过'
  if (status === 'pending') return '待审核'
  return '未通过'
}

const trendOption = computed<EChartsCoreOption>(() => ({
  backgroundColor: 'transparent',
  animation: !reduceMotion,
  animationDuration: 1050,
  animationEasing: 'cubicOut',
  legend: {
    top: 0,
    right: 0,
    itemWidth: 9,
    itemHeight: 9,
    icon: 'roundRect',
    textStyle: { color: axisLabelColor.value, fontSize: 10.5 },
    data: ['文章评论', '随笔评论'],
  },
  grid: { left: 4, right: 18, top: 38, bottom: 0, containLabel: true },
  tooltip: {
    trigger: 'axis',
    confine: true,
    ...tooltipStyle.value,
    axisPointer: {
      type: 'line',
      lineStyle: { color: 'rgba(59,130,246,0.3)', width: 1 },
    },
    formatter: (params: unknown) => {
      const list = Array.isArray(params)
        ? (params as { seriesName?: string; axisValue?: string; data?: number }[])
        : []
      const head = list[0]
      const rows = list
        .map(
          (item) =>
            `<div style="display:flex;justify-content:space-between;gap:18px;font-size:12px"><span>${item.seriesName ?? ''}</span><b>${item.data ?? 0} 条</b></div>`,
        )
        .join('')
      return `<div style="font-size:11px;color:#94a3b8">${head?.axisValue ?? ''}</div><div style="margin-top:5px;display:grid;gap:3px">${rows}</div>`
    },
  },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: (stats.value?.daily ?? []).map((day) => day.label),
    axisLine: { lineStyle: { color: 'rgba(148,163,184,0.24)' } },
    axisTick: { show: false },
    axisLabel: { color: axisLabelColor.value, fontSize: 10.5, margin: 12 },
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
      name: '文章评论',
      type: 'line',
      data: (stats.value?.daily ?? []).map((day) => day.article),
      smooth: 0.4,
      showSymbol: false,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: { width: 2.5, color: '#3b82f6' },
      itemStyle: { color: '#3b82f6', borderColor: chartSurface.value, borderWidth: 2 },
      areaStyle: {
        color: new graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(59,130,246,0.14)' },
          { offset: 1, color: 'rgba(59,130,246,0)' },
        ]),
      },
      emphasis: { focus: 'series' },
    },
    {
      name: '随笔评论',
      type: 'line',
      data: (stats.value?.daily ?? []).map((day) => day.essay),
      smooth: 0.4,
      showSymbol: false,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: { width: 2.5, color: '#8b5cf6' },
      itemStyle: { color: '#8b5cf6', borderColor: chartSurface.value, borderWidth: 2 },
      areaStyle: {
        color: new graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(139,92,246,0.13)' },
          { offset: 1, color: 'rgba(139,92,246,0)' },
        ]),
      },
      emphasis: { focus: 'series' },
    },
  ],
}))

const statusOption = computed<EChartsCoreOption>(() => ({
  backgroundColor: 'transparent',
  animation: !reduceMotion,
  tooltip: {
    trigger: 'item',
    confine: true,
    ...tooltipStyle.value,
    formatter: '{b}<br/>{c} 条 · {d}%',
  },
  series: [
    {
      type: 'pie',
      radius: ['54%', '77%'],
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
      data: statusLegend.value
        .filter((item) => item.value > 0)
        .map((item) => ({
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
    const result = await fetchAdminCommentStats()
    if (current !== requestId) return
    stats.value = result
  } catch (error) {
    if (current !== requestId) return
    console.error('[adminCommentsData] 加载评论数据失败', error)
    loadError.value = '评论数据加载失败了，请稍后重试。'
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
  background: #8b5cf6;
  box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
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

.status-chart {
  display: grid;
  grid-template-columns: minmax(170px, 1fr) minmax(130px, 0.85fr);
  align-items: center;
  gap: 8px;
}

.status-donut {
  position: relative;
  height: 216px;
}

.status-center {
  position: absolute;
  top: 50%;
  left: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.status-center span {
  color: #9aa8b7;
  font-size: 9px;
}

.status-center strong {
  margin: 1px 0;
  color: #2f4358;
  font-family: 'huoxie', sans-serif;
  font-size: 24px;
  font-weight: normal;
  font-variant-numeric: tabular-nums;
}

.status-legend {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.status-legend-row {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #7b8da0;
  font-size: 10px;
}

.status-dot {
  height: 7px;
  width: 7px;
  flex-shrink: 0;
  border-radius: 999px;
}

.status-name {
  min-width: 0;
  flex: 1;
}

.status-legend-row b {
  color: #53677d;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.status-legend-row em {
  width: 28px;
  color: #a4b1bf;
  font-size: 9px;
  font-style: normal;
  text-align: right;
}

.recent-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.recent-item {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  border-radius: 10px;
  padding: 9px 6px;
  transition: background-color 0.2s ease;
}

.recent-item:hover {
  background: #f8fbff;
}

.recent-type {
  flex-shrink: 0;
  border-radius: 999px;
  padding: 1px 6px;
  font-size: 9px;
  line-height: 16px;
}

.recent-type.is-article {
  background: #eff6ff;
  color: #2563eb;
}

.recent-type.is-essay {
  background: #f5f3ff;
  color: #7c3aed;
}

.recent-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.recent-name {
  color: #4d6175;
  font-size: 11px;
  font-weight: 600;
}

.recent-status {
  border-radius: 999px;
  padding: 0 6px;
  font-size: 8.5px;
  line-height: 16px;
}

.recent-status.is-approved {
  background: #ecfdf5;
  color: #059669;
}

.recent-status.is-pending {
  background: #fffbeb;
  color: #b45309;
}

.recent-status.is-rejected {
  background: #fff1f2;
  color: #be123c;
}

.recent-time {
  margin-left: auto;
  color: #adb9c6;
  font-size: 9px;
  font-variant-numeric: tabular-nums;
}

.recent-content {
  display: -webkit-box;
  margin-top: 3px;
  overflow: hidden;
  color: #7b8da0;
  font-size: 10.5px;
  line-height: 1.7;
  word-break: break-word;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.recent-target {
  margin-top: 3px;
  color: #a4b1bf;
  font-size: 9px;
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

.dark .status-center span,
.dark .status-legend-row em {
  color: #64748b;
}

.dark .status-center strong,
.dark .status-legend-row b {
  color: #dbe6f2;
}

.dark .status-legend-row {
  color: #8093a8;
}

.dark .recent-item:hover {
  background: rgba(30, 48, 70, 0.45);
}

.dark .recent-name {
  color: #b6c4d4;
}

.dark .recent-content,
.dark .recent-target {
  color: #71849a;
}

.dark .recent-time {
  color: #5d7089;
}

.dark .recent-type.is-article {
  background: rgba(59, 130, 246, 0.14);
  color: #93c5fd;
}

.dark .recent-type.is-essay {
  background: rgba(139, 92, 246, 0.14);
  color: #c4b5fd;
}

.dark .recent-status.is-approved {
  background: rgba(16, 185, 129, 0.14);
  color: #6ee7b7;
}

.dark .recent-status.is-pending {
  background: rgba(217, 119, 6, 0.16);
  color: #fcd34d;
}

.dark .recent-status.is-rejected {
  background: rgba(225, 29, 72, 0.14);
  color: #fda4af;
}

@media (max-width: 640px) {
  .status-chart {
    grid-template-columns: minmax(0, 1fr);
  }

  .status-donut {
    height: 210px;
  }
}
</style>
