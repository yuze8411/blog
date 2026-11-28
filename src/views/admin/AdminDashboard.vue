<template>
  <div class="admin-dashboard">
    <!-- 背景：白色为底，叠一层很淡的网格和几团柔和光晕 -->
    <div class="dash-backdrop" aria-hidden="true">
      <span class="dash-grid"></span>
      <span class="dash-orb is-blue"></span>
      <span class="dash-orb is-violet"></span>
      <span class="dash-orb is-amber"></span>
    </div>

    <div class="dash-shell">
      <!-- ==================== 欢迎区 ==================== -->
      <section class="dash-hero dash-rise">
        <div class="hero-aurora" aria-hidden="true"></div>

        <div class="hero-copy">
          <p class="hero-eyebrow">
            <span class="hero-live">
              <span class="hero-live-ping"></span>
              <span class="hero-live-dot"></span>
            </span>
            BACKEND CONSOLE
            <span class="hero-date">{{ todayLabel }}</span>
          </p>

          <h1 class="hero-title">{{ greeting }}，<span>雨落千山</span></h1>
          <p class="hero-desc">
            这里是博客的后台工作台。写文章、记录随笔、审核互动、整理时光和旅行照片，
            内容发布之外的琐碎事情，都可以从这里开始。
          </p>

          <div class="hero-actions">
            <RouterLink to="/admin/articleedit" class="hero-btn is-primary">
              <el-icon :size="15"><EditPen /></el-icon>
              写一篇文章
              <span class="hero-btn-arrow">→</span>
            </RouterLink>
            <RouterLink to="/admin/essayedit" class="hero-btn is-secondary">
              <el-icon :size="15"><DocumentAdd /></el-icon>
              记录随笔
            </RouterLink>
            <RouterLink to="/" class="hero-btn is-ghost">
              <el-icon :size="15"><View /></el-icon>
              查看前台
            </RouterLink>
          </div>

          <div class="hero-tags">
            <span>AI 写作</span>
            <span>评论审核</span>
            <span>内容管理</span>
            <span>站点数据</span>
          </div>
        </div>

        <aside class="hero-panel">
          <div class="hero-panel-head">
            <span>今日概览</span>
            <div class="hero-panel-actions">
              <span class="hero-live-pill">LIVE</span>
              <button
                type="button"
                class="hero-refresh"
                :disabled="loading"
                :aria-label="loading ? '正在刷新后台数据' : '刷新后台数据'"
                title="刷新后台数据"
                @click="loadDashboard"
              >
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.6"
                  :class="{ 'is-spinning': loading }"
                  aria-hidden="true"
                >
                  <path
                    d="M16.5 9.4A6.6 6.6 0 1 0 15 14.2M16.5 4.6v4.8h-4.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </button>
            </div>
          </div>
          <p class="hero-updated">数据更新于 {{ updatedLabel }}</p>

          <div class="today-list">
            <RouterLink
              v-for="item in todayItems"
              :key="item.label"
              :to="item.to"
              class="today-item"
            >
              <span class="today-icon" :class="`tone-${item.tone}`">
                <el-icon :size="15"><component :is="item.icon" /></el-icon>
              </span>
              <div class="min-w-0">
                <p class="today-label">{{ item.label }}</p>
                <p class="today-hint">{{ item.hint }}</p>
              </div>
              <span class="today-value">{{ item.value }}</span>
            </RouterLink>
          </div>

          <div class="hero-progress">
            <div class="hero-progress-head">
              <span>本月内容完成度</span>
              <b>{{ monthPercent }}%</b>
            </div>
            <div class="hero-progress-track">
              <span class="hero-progress-bar" :style="{ width: `${monthPercent}%` }"></span>
            </div>
            <p class="hero-progress-hint">{{ monthHint }}</p>
          </div>
        </aside>
      </section>

      <div v-if="loadError" class="dash-error" role="alert">
        <span>{{ loadError }}</span>
        <button type="button" @click="loadDashboard">重新加载</button>
      </div>

      <!-- ==================== 四个真实数据指标 ==================== -->
      <section class="dash-metrics dash-rise" style="animation-delay: 90ms">
        <RouterLink
          v-for="(metric, index) in metricCards"
          :key="metric.label"
          :to="metric.to"
          class="metric-card"
          :class="`tone-${metric.tone}`"
        >
          <div class="metric-top">
            <span class="metric-icon">
              <el-icon :size="18"><component :is="metric.icon" /></el-icon>
            </span>
            <span class="metric-delta">
              <svg viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path
                  d="M2.5 8.5 5 6l1.8 1.6L9.5 4"
                  stroke="currentColor"
                  stroke-width="1.3"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              {{ metric.delta }}
            </span>
          </div>
          <p class="metric-label">{{ metric.label }}</p>
          <p class="metric-value">
            {{ metricValues[index] ?? 0 }}
            <span>{{ metric.unit }}</span>
          </p>
          <p class="metric-hint">{{ metric.hint }}</p>
          <span class="metric-line"></span>
        </RouterLink>
      </section>

      <!-- ==================== AI 能力提示 ==================== -->
      <section class="dash-ai dash-rise" style="animation-delay: 150ms">
        <span class="ai-icon" aria-hidden="true">
          <el-icon :size="20"><MagicStick /></el-icon>
        </span>
        <div class="ai-copy">
          <p class="ai-title">AI 助手已就位</p>
          <p class="ai-desc">
            写文章时可以边写边润色，随笔可以在原文基础上调整结构，评论管理还支持 AI 辅助审核。
          </p>
        </div>
        <div class="ai-tags">
          <span>文章写作</span>
          <span>随笔润色</span>
          <span>评论审核</span>
        </div>
        <RouterLink to="/admin/articleedit" class="ai-link">
          开始使用
          <span>→</span>
        </RouterLink>
      </section>

      <!-- ==================== 后台功能一览 ==================== -->
      <section v-reveal="60" class="dash-block">
        <header class="section-head">
          <div>
            <p class="section-eyebrow">FEATURES</p>
            <h2 class="section-title">后台功能一览</h2>
            <p class="section-desc">从内容生产到互动维护，常用入口都在这里。</p>
          </div>
          <span class="demo-pill">8 个管理入口</span>
        </header>

        <div class="feature-grid">
          <RouterLink
            v-for="feature in features"
            :key="feature.title"
            :to="feature.to"
            class="feature-card"
            :class="`tone-${feature.tone}`"
          >
            <div class="feature-top">
              <span class="feature-icon">
                <el-icon :size="19"><component :is="feature.icon" /></el-icon>
              </span>
              <span class="feature-tag">{{ feature.tag }}</span>
              <span class="feature-arrow" aria-hidden="true">↗</span>
            </div>
            <h3 class="feature-title">{{ feature.title }}</h3>
            <p class="feature-desc">{{ feature.desc }}</p>
            <span class="feature-link">进入管理 →</span>
          </RouterLink>
        </div>
      </section>

      <!-- ==================== 图表区 ==================== -->
      <section ref="chartsSection" v-reveal="60" class="dash-charts">
        <article class="dash-card trend-card">
          <header class="card-head">
            <div>
              <p class="section-eyebrow">VISITS TREND</p>
              <h2 class="card-title">最近 {{ trendRange }} 天访问趋势</h2>
              <p class="card-desc">看看站点最近的热度变化</p>
            </div>
            <div class="card-head-actions">
              <div class="range-switch" role="group" aria-label="选择访问趋势时间范围">
                <button
                  type="button"
                  :class="{ 'is-active': trendRange === 7 }"
                  :aria-pressed="trendRange === 7"
                  @click="trendRange = 7"
                >
                  7 天
                </button>
                <button
                  type="button"
                  :class="{ 'is-active': trendRange === 14 }"
                  :aria-pressed="trendRange === 14"
                  @click="trendRange = 14"
                >
                  14 天
                </button>
              </div>
              <span class="demo-pill">{{ dataStateLabel }}</span>
            </div>
          </header>

          <template v-if="hasTrendData">
            <div v-if="chartsReady" class="chart-box">
              <StatsChart
                :option="trendOption"
                :aria-label="`最近 ${trendRange} 天站点访问趋势折线图`"
              />
            </div>
            <div v-else class="dash-chart-empty">
              <span class="dash-chart-empty-icon" aria-hidden="true">↗</span>
              <p>正在准备访问趋势图…</p>
              <span>图表会在进入可视区域后自动加载。</span>
            </div>

            <footer class="chart-foot">
              <span class="chart-legend">
                <i class="legend-dot is-blue"></i>
                访问量
              </span>
              <span
                >峰值 <b>{{ trendPeak }}</b> 次</span
              >
              <span :class="trendGrowth >= 0 ? 'chart-up' : 'chart-down'">
                {{ trendGrowth >= 0 ? '↑' : '↓' }} {{ Math.abs(trendGrowth) }}% 较前半段
              </span>
              <RouterLink to="/admin/data/visits" class="chart-more">完整统计 →</RouterLink>
            </footer>
          </template>

          <div v-else class="dash-chart-empty">
            <span class="dash-chart-empty-icon" aria-hidden="true">↗</span>
            <p>
              {{ dashboard?.trendAvailable ? '访问记录还在累计中' : '每日访问记录还没有准备好' }}
            </p>
            <span>
              {{
                dashboard?.trendAvailable
                  ? '前台每次进入公开页面都会记录一次访问，过几天就能看到趋势。'
                  : '请在 Supabase 执行 sql.text 第 15 段。'
              }}
            </span>
            <RouterLink to="/admin/data/visits">查看完整访问统计 →</RouterLink>
          </div>
        </article>

        <article class="dash-card compose-card">
          <header class="card-head">
            <div>
              <p class="section-eyebrow">CONTENT MIX</p>
              <h2 class="card-title">内容构成</h2>
              <p class="card-desc">悬停查看占比，点击进入文章数据</p>
            </div>
            <span class="demo-pill">{{ dataStateLabel }}</span>
          </header>

          <template v-if="compositionTotal > 0">
            <div v-if="chartsReady" class="donut-box">
              <StatsChart
                :option="compositionOption"
                class="cursor-pointer"
                aria-label="内容类型占比环形图"
                @hover="handleCompositionHover"
                @select="openArticleData"
              />
              <div class="donut-center">
                <span>{{ activeComposition?.name ?? '总内容' }}</span>
                <strong>{{ activeComposition?.value ?? compositionTotal }}</strong>
                <span>{{ activeComposition ? `${activeComposition.percent}%` : '项' }}</span>
              </div>
            </div>
            <div v-else class="dash-chart-empty">
              <span class="dash-chart-empty-icon" aria-hidden="true">◎</span>
              <p>正在准备内容构成图…</p>
              <span>图表会在进入可视区域后自动加载。</span>
            </div>

            <div v-if="chartsReady" class="compose-legend">
              <div
                v-for="item in compositionWithPercent"
                :key="item.name"
                class="compose-row"
                :class="{ 'is-active': activeCompositionName === item.name }"
                @mouseenter="setCompositionHover(item.name)"
                @mouseleave="setCompositionHover(null)"
              >
                <span class="compose-dot" :style="{ backgroundColor: item.color }"></span>
                <span class="compose-name">{{ item.name }}</span>
                <b>{{ item.value }}</b>
                <em>{{ item.percent }}%</em>
              </div>
            </div>
          </template>

          <div v-else class="dash-chart-empty">
            <span class="dash-chart-empty-icon" aria-hidden="true">◎</span>
            <p>还没有内容可以统计</p>
            <span>发布文章、随笔或上传旅行照片后，这里会自动更新。</span>
            <RouterLink to="/admin/manage/articles">去管理内容 →</RouterLink>
          </div>
        </article>
      </section>

      <!-- ==================== 动态 + 本周目标 ==================== -->
      <section v-reveal="60" class="dash-bottom">
        <article class="dash-card activity-card">
          <header class="card-head">
            <div>
              <p class="section-eyebrow">RECENT ACTIVITY</p>
              <h2 class="card-title">最近动态</h2>
              <p class="card-desc">后台最近发生的一些小事</p>
            </div>
            <span class="demo-pill">{{ dataStateLabel }}</span>
          </header>

          <div v-if="activities.length" class="activity-list">
            <RouterLink
              v-for="item in activities"
              :key="item.id"
              :to="item.to"
              class="activity-item"
            >
              <span class="activity-icon" :class="`tone-${item.tone}`">
                <el-icon :size="15"><component :is="item.icon" /></el-icon>
              </span>
              <div class="min-w-0 flex-1">
                <p class="activity-title">{{ item.title }}</p>
                <p class="activity-desc">{{ item.desc }}</p>
              </div>
              <time class="activity-time">{{ item.time }}</time>
            </RouterLink>
          </div>
          <div v-else class="dash-list-empty">暂时还没有新的动态</div>
        </article>

        <article class="dash-card goals-card">
          <header class="card-head">
            <div>
              <p class="section-eyebrow">WEEKLY PACE</p>
              <h2 class="card-title">本周节奏</h2>
              <p class="card-desc">给内容安排一点温柔的进度</p>
            </div>
          </header>

          <div class="goal-list">
            <RouterLink v-for="goal in goals" :key="goal.label" :to="goal.to" class="goal-row">
              <div class="goal-head">
                <span>{{ goal.label }}</span>
                <b
                  >{{ goal.current }}<em>/{{ goal.total }}</em></b
                >
              </div>
              <div class="goal-track">
                <span
                  class="goal-bar"
                  :class="`tone-${goal.tone}`"
                  :style="{ width: `${goal.percent}%` }"
                ></span>
              </div>
            </RouterLink>
          </div>

          <div class="goal-tip">
            <span class="goal-tip-icon">☕</span>
            <p>不用着急，把想写的东西慢慢写下来就好。</p>
          </div>
        </article>
      </section>

      <footer class="dash-foot">
        后台首页 · 数据实时来自 Supabase，内容更新后刷新页面即可看到最新状态。
      </footer>
    </div>

    <AdminLoding overlay v-if="loading && !dashboard" text="正在读取后台数据…" />
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Component } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import {
  ChatDotRound,
  Clock,
  CollectionTag,
  Comment,
  DataLine,
  Document,
  DocumentAdd,
  EditPen,
  FolderOpened,
  MagicStick,
  MessageBox,
  Picture,
  Promotion,
  View,
} from '@element-plus/icons-vue'
import { graphic } from 'echarts/core'
import type { EChartsCoreOption } from 'echarts/core'
import {
  fetchAdminDashboardData,
  type AdminDashboardData,
  type DashboardActivityType,
} from '@/api/adminDashboard'
import AdminLoding from '@/components/common/admin/AdminLoding.vue'
import StatsChart from '@/components/business/Stats/StatsChart.vue'
import { useAdminChartTheme } from '@/composables/useAdminChartTheme'
import { vReveal } from '@/directives/reveal'
import { categoryChartColor } from '@/utils/adminDataColors'
import { formatDate } from '@/utils/date'

const router = useRouter()

// ---------------- 时间问候 ----------------
const now = new Date()
const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了'
  if (hour < 12) return '上午好'
  if (hour < 18) return '下午好'
  return '晚上好'
})
const todayLabel = now.toLocaleDateString('zh-CN', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  weekday: 'long',
})

// ---------------- 后台数据 ----------------
const dashboard = ref<AdminDashboardData | null>(null)
const loading = ref(true)
const loadError = ref('')
let requestId = 0

async function loadDashboard() {
  const current = ++requestId
  loading.value = true
  loadError.value = ''

  try {
    const result = await fetchAdminDashboardData()
    if (current !== requestId) return
    dashboard.value = result
  } catch (error) {
    if (current !== requestId) return
    console.error('[adminDashboard] 加载后台数据失败', error)
    loadError.value = '后台数据没有加载出来，请稍后重试。'
  } finally {
    if (current === requestId) loading.value = false
  }
}

const updatedLabel = computed(() => {
  const value = dashboard.value?.updatedAt
  if (!value) return '等待数据'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '刚刚'
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
})

const dataStateLabel = computed(() => {
  if (loading.value) return dashboard.value ? '刷新中…' : '读取中'
  return dashboard.value ? '实时数据' : '等待数据'
})

// ---------------- 今日概览 ----------------
const todayItems = computed(() => {
  const data = dashboard.value
  return [
    {
      label: '今日访问',
      value: String(data?.today.visits ?? 0),
      hint: '来自每日访问记录',
      tone: 'blue',
      icon: DataLine,
      to: '/admin/data/visits',
    },
    {
      label: '新增评论',
      value: String(data?.today.comments ?? 0),
      hint: `${data?.counts.pendingComments ?? 0} 条待审核`,
      tone: 'violet',
      icon: Comment,
      to: '/admin/manage/comments',
    },
    {
      label: '内容发布',
      value: String(data?.today.published ?? 0),
      hint: '文章 · 随笔',
      tone: 'amber',
      icon: Promotion,
      to: '/admin/manage/articles',
    },
  ]
})

const monthPercent = computed(() => dashboard.value?.month.percent ?? 0)
const monthHint = computed(() => {
  const month = dashboard.value?.month
  if (!month) return '正在读取本月内容进度…'
  if (month.remaining > 0) return `距离本月小目标还差 ${month.remaining} 篇内容`
  return '本月目标已完成，继续保持'
})

// ---------------- 四个数据指标 ----------------
interface MetricCard {
  label: string
  value: number
  unit: string
  delta: string
  hint: string
  tone: string
  icon: Component
  to: string
}

const metricCards = computed<MetricCard[]>(() => {
  const data = dashboard.value
  return [
    {
      label: '文章总数',
      value: data?.counts.articles ?? 0,
      unit: '篇',
      delta: `+${data?.deltas.articles ?? 0} 本月`,
      hint: `${data?.counts.publishedArticles ?? 0} 篇已发布`,
      tone: 'blue',
      icon: Document,
      to: '/admin/data/articles',
    },
    {
      label: '随笔记录',
      value: data?.counts.essays ?? 0,
      unit: '篇',
      delta: `+${data?.deltas.essays ?? 0} 本月`,
      hint: `${data?.counts.publishedEssays ?? 0} 篇已发布`,
      tone: 'violet',
      icon: EditPen,
      to: '/admin/manage/essays',
    },
    {
      label: '评论互动',
      value: (data?.counts.articleComments ?? 0) + (data?.counts.essayComments ?? 0),
      unit: '条',
      delta: `+${data?.deltas.comments ?? 0} 今日`,
      hint: `${data?.counts.pendingComments ?? 0} 条待审核`,
      tone: 'amber',
      icon: ChatDotRound,
      to: '/admin/manage/comments',
    },
    {
      label: '留言访客',
      value: data?.counts.messages ?? 0,
      unit: '条',
      delta: `+${data?.deltas.messages ?? 0} 今日`,
      hint: `${data?.counts.pendingMessages ?? 0} 条待审核`,
      tone: 'rose',
      icon: MessageBox,
      to: '/admin/manage/messages',
    },
  ]
})

const metricValues = ref<number[]>([0, 0, 0, 0])
let metricRaf = 0

function animateMetrics(targets: number[]) {
  cancelAnimationFrame(metricRaf)

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    metricValues.value = targets
    return
  }

  const from = metricValues.value.slice()
  if (targets.every((target, index) => target === (from[index] ?? 0))) return

  const start = performance.now()
  const duration = 850

  const tick = (timestamp: number) => {
    const progress = Math.min(1, (timestamp - start) / duration)
    metricValues.value = targets.map((target, index) => {
      const current = from[index] ?? 0
      const local = Math.min(1, Math.max(0, (timestamp - start - index * 65) / duration))
      const eased = 1 - Math.pow(1 - local, 3)
      return Math.round(current + (target - current) * eased)
    })

    if (progress < 1) metricRaf = requestAnimationFrame(tick)
  }

  metricRaf = requestAnimationFrame(tick)
}

watch(
  () => metricCards.value.map((metric) => metric.value),
  (targets) => animateMetrics(targets),
  { immediate: true },
)

// ---------------- 后台功能卡片 ----------------
interface FeatureCard {
  title: string
  desc: string
  to: string
  tag: string
  tone: string
  icon: Component
}

const features: FeatureCard[] = [
  {
    title: '文章管理',
    desc: '编辑、发布与隐藏技术文章，维护分类、标签和封面。',
    to: '/admin/manage/articles',
    tag: '内容',
    tone: 'blue',
    icon: Document,
  },
  {
    title: '随笔管理',
    desc: '用 Markdown 记录生活，支持草稿、展示状态和评论。',
    to: '/admin/manage/essays',
    tag: '生活',
    tone: 'violet',
    icon: EditPen,
  },
  {
    title: '评论管理',
    desc: '文章评论与随笔评论统一审核，支持 AI 辅助判断。',
    to: '/admin/manage/comments',
    tag: '互动',
    tone: 'amber',
    icon: ChatDotRound,
  },
  {
    title: '留言管理',
    desc: '审核访客留言，让前台留言墙保持干净和友好。',
    to: '/admin/manage/messages',
    tag: '互动',
    tone: 'rose',
    icon: MessageBox,
  },
  {
    title: '时光管理',
    desc: '挑选文章加入时光轴，前台按发布时间自动排列。',
    to: '/admin/manage/milestones',
    tag: '展示',
    tone: 'teal',
    icon: Clock,
  },
  {
    title: '游记管理',
    desc: '整理旅行照片、拍摄时间和照片背后的故事。',
    to: '/admin/manage/travel',
    tag: '展示',
    tone: 'sky',
    icon: Picture,
  },
  {
    title: '分类管理',
    desc: '维护文章分类和显示顺序，让内容结构更清晰。',
    to: '/admin/manage/categories',
    tag: '组织',
    tone: 'indigo',
    icon: FolderOpened,
  },
  {
    title: '标签管理',
    desc: '整理标签体系，让文章更容易被读者找到。',
    to: '/admin/manage/tags',
    tag: '组织',
    tone: 'cyan',
    icon: CollectionTag,
  },
]

// ---------------- 最近动态 ----------------
const ACTIVITY_META: Record<DashboardActivityType, { tone: string; icon: Component }> = {
  article: { tone: 'blue', icon: Document },
  essay: { tone: 'violet', icon: EditPen },
  'article-comment': { tone: 'amber', icon: ChatDotRound },
  'essay-comment': { tone: 'sky', icon: Comment },
  message: { tone: 'rose', icon: MessageBox },
  travel: { tone: 'indigo', icon: Picture },
}

function relativeTime(value: string) {
  const time = new Date(value).getTime()
  if (Number.isNaN(time)) return '刚刚'

  const diff = Date.now() - time
  if (diff < 60_000) return '刚刚'
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} 分钟前`
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)} 小时前`
  if (diff < 172_800_000) return '昨天'
  return formatDate(value, false)
}

const activities = computed(() =>
  (dashboard.value?.activities ?? []).map((item) => ({
    ...item,
    ...ACTIVITY_META[item.type],
    time: relativeTime(item.createdAt),
  })),
)

// ---------------- 本周目标 ----------------
const goals = computed(() => {
  const week = dashboard.value?.week
  return [
    {
      label: '发布文章',
      current: week?.articles ?? 0,
      total: 5,
      tone: 'blue',
      to: '/admin/articleedit',
    },
    {
      label: '记录随笔',
      current: week?.essays ?? 0,
      total: 4,
      tone: 'violet',
      to: '/admin/essayedit',
    },
    {
      label: '互动新增',
      current: week?.comments ?? 0,
      total: 20,
      tone: 'amber',
      to: '/admin/manage/comments',
    },
  ].map((goal) => ({
    ...goal,
    percent: Math.min(100, Math.round((goal.current / goal.total) * 100)),
  }))
})

// ---------------- 图表主题 ----------------
const {
  isDark,
  reduceMotion,
  chartSurface,
  axisLabelColor,
  splitLineColor,
  tooltipStyle: tooltipBase,
} = useAdminChartTheme()

// 图表进入视口后再初始化，这样滚动到图表区时能看到 ECharts 的入场动画
const chartsSection = ref<HTMLElement | null>(null)
const chartsReady = ref(false)
let chartsObserver: IntersectionObserver | null = null

// 真实数据：最近 14 天的每日访问量
const trendRange = ref<7 | 14>(14)
const trendData = computed(() => dashboard.value?.trend ?? [])
const trendVisibleDays = computed(() =>
  trendData.value.slice(-trendRange.value).map((item) => item.label),
)
const trendVisibleValues = computed(() =>
  trendData.value.slice(-trendRange.value).map((item) => item.count),
)
const hasTrendData = computed(() => trendVisibleValues.value.some((value) => value > 0))
const trendPeak = computed(() => {
  const values = trendVisibleValues.value
  return values.length ? Math.max(...values) : 0
})
const trendGrowth = computed(() => {
  const values = trendVisibleValues.value
  if (!values.length) return 0
  const half = Math.floor(values.length / 2)
  const previous = values.slice(0, half).reduce((total, value) => total + value, 0)
  const recent = values.slice(half).reduce((total, value) => total + value, 0)
  if (!previous) return 0
  return Math.round(((recent - previous) / previous) * 1000) / 10
})

const trendOption = computed<EChartsCoreOption>(() => ({
  backgroundColor: 'transparent',
  animation: !reduceMotion,
  animationDuration: 1300,
  animationEasing: 'cubicOut',
  grid: { left: 4, right: 18, top: 34, bottom: 0, containLabel: true },
  tooltip: {
    trigger: 'axis',
    confine: true,
    ...tooltipBase.value,
    axisPointer: {
      type: 'line',
      lineStyle: { color: isDark.value ? 'rgba(96,165,250,0.4)' : 'rgba(59,130,246,0.28)' },
    },
    formatter: (params: unknown) => {
      const list = Array.isArray(params) ? (params as { axisValue?: string; data?: number }[]) : []
      const point = list[0]
      return `<div style="font-size:11px;color:${
        isDark.value ? '#94a3b8' : '#64748b'
      }">${point?.axisValue ?? ''}</div><div style="margin-top:4px;font-size:14px;font-weight:600">访问量 ${point?.data ?? 0} 次</div>`
    },
  },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: trendVisibleDays.value,
    axisLine: {
      lineStyle: { color: isDark.value ? 'rgba(148,163,184,0.2)' : 'rgba(148,163,184,0.26)' },
    },
    axisTick: { show: false },
    axisLabel: {
      color: axisLabelColor.value,
      fontSize: 10.5,
      margin: 12,
    },
  },
  yAxis: {
    type: 'value',
    splitNumber: 4,
    axisLabel: { color: axisLabelColor.value, fontSize: 10.5 },
    splitLine: { lineStyle: { color: splitLineColor.value, type: 'dashed' } },
  },
  series: [
    {
      name: '访问量',
      type: 'line',
      data: trendVisibleValues.value,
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
        shadowColor: isDark.value ? 'rgba(96,165,250,0.25)' : 'rgba(59,130,246,0.2)',
      },
      itemStyle: {
        color: '#3b82f6',
        borderColor: chartSurface.value,
        borderWidth: 2,
      },
      areaStyle: {
        color: new graphic.LinearGradient(0, 0, 0, 1, [
          {
            offset: 0,
            color: isDark.value ? 'rgba(96,165,250,0.28)' : 'rgba(59,130,246,0.18)',
          },
          { offset: 1, color: 'rgba(59,130,246,0)' },
        ]),
      },
      emphasis: { focus: 'series', scale: 1.4 },
      markPoint: {
        symbolSize: 36,
        data: [{ type: 'max', name: '峰值' }],
        label: {
          show: true,
          formatter: '峰值',
          color: '#fff',
          fontSize: 9,
        },
        itemStyle: {
          color: '#7c3aed',
          shadowBlur: 12,
          shadowColor: 'rgba(124,58,237,0.28)',
        },
      },
      animationDelay: (index: number) => index * 34,
    },
  ],
}))

// 真实数据：内容构成（前台可见的文章 / 随笔 / 游记 / 已通过留言）
const composition = computed(() =>
  (dashboard.value?.composition ?? [])
    .filter((item) => item.value > 0)
    .map((item) => ({ ...item, color: categoryChartColor(item.name) })),
)
const compositionTotal = computed(() =>
  composition.value.reduce((total, item) => total + item.value, 0),
)
const compositionWithPercent = computed(() =>
  composition.value.map((item) => ({
    ...item,
    percent:
      compositionTotal.value > 0 ? Math.round((item.value / compositionTotal.value) * 100) : 0,
  })),
)

const activeCompositionName = ref<string | null>(null)
const activeComposition = computed(
  () =>
    compositionWithPercent.value.find((item) => item.name === activeCompositionName.value) ?? null,
)

function handleCompositionHover(name: string | null) {
  activeCompositionName.value =
    name && compositionWithPercent.value.some((item) => item.name === name) ? name : null
}

function openArticleData() {
  void router.push('/admin/data/articles')
}

function setCompositionHover(name: string | null) {
  activeCompositionName.value = name
}

const compositionOption = computed<EChartsCoreOption>(() => ({
  backgroundColor: 'transparent',
  animation: !reduceMotion,
  tooltip: {
    trigger: 'item',
    confine: true,
    ...tooltipBase.value,
    formatter: '{b}<br/>{c} 项 · {d}%',
  },
  series: [
    {
      type: 'pie',
      radius: ['56%', '78%'],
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
        scaleSize: 8,
        itemStyle: {
          shadowBlur: 22,
          shadowColor: isDark.value ? 'rgba(0,0,0,0.45)' : 'rgba(15,23,42,0.16)',
        },
      },
      animationType: 'scale',
      animationEasing: 'elasticOut',
      animationDuration: 900,
      animationDelay: (index: number) => index * 100,
      data: compositionWithPercent.value.map((item) => ({
        name: item.name,
        value: item.value,
        itemStyle: { color: item.color },
      })),
    },
  ],
}))

onMounted(() => {
  void loadDashboard()

  if (typeof IntersectionObserver === 'undefined' || !chartsSection.value) {
    chartsReady.value = true
    return
  }

  chartsObserver = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      chartsReady.value = true
      chartsObserver?.disconnect()
      chartsObserver = null
    },
    { rootMargin: '120px 0px' },
  )
  chartsObserver.observe(chartsSection.value)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(metricRaf)
  chartsObserver?.disconnect()
  chartsObserver = null
})
</script>

<style scoped>
/* ==================== 页面底色 ==================== */
.admin-dashboard {
  position: relative;
  min-height: 100%;
  overflow: hidden;
  border: 1px solid #e9eef6;
  border-radius: 24px;
  background: #ffffff;
  color: #334155;
  box-shadow: 0 24px 60px -52px rgba(15, 23, 42, 0.35);
}

.dash-backdrop {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.dash-grid {
  position: absolute;
  inset: 0;
  opacity: 0.45;
  background-image:
    linear-gradient(rgba(120, 150, 195, 0.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(120, 150, 195, 0.045) 1px, transparent 1px);
  background-size: 36px 36px;
  mask-image: linear-gradient(180deg, #000 0%, transparent 85%);
}

.dash-orb {
  position: absolute;
  border-radius: 999px;
  filter: blur(70px);
  opacity: 0.55;
  animation: dash-float 16s ease-in-out infinite;
}

.dash-orb.is-blue {
  top: -120px;
  right: 8%;
  height: 320px;
  width: 320px;
  background: rgba(191, 219, 254, 0.5);
}

.dash-orb.is-violet {
  top: 38%;
  left: -120px;
  height: 280px;
  width: 280px;
  background: rgba(221, 214, 254, 0.38);
  animation-delay: -5s;
}

.dash-orb.is-amber {
  right: -100px;
  bottom: 12%;
  height: 260px;
  width: 260px;
  background: rgba(253, 230, 190, 0.34);
  animation-delay: -9s;
}

.dash-shell {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 1420px;
  margin: 0 auto;
  padding: 22px;
}

/* 进入动画 */
.dash-rise {
  animation: dash-rise 0.62s cubic-bezier(0.22, 0.61, 0.36, 1) both;
}

/* ==================== 欢迎区 ==================== */
.dash-hero {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 326px;
  gap: 26px;
  overflow: hidden;
  border: 1px solid #e5edf8;
  border-radius: 24px;
  padding: 28px;
  background:
    radial-gradient(120% 150% at 100% 0%, rgba(219, 234, 254, 0.52), transparent 56%),
    linear-gradient(135deg, #ffffff 0%, #fbfdff 55%, #f6faff 100%);
}

.hero-aurora {
  position: absolute;
  top: -210px;
  right: -150px;
  height: 430px;
  width: 430px;
  border-radius: 999px;
  background: conic-gradient(
    from 120deg,
    rgba(96, 165, 250, 0.2),
    rgba(167, 139, 250, 0.16),
    rgba(251, 191, 36, 0.12),
    rgba(96, 165, 250, 0.2)
  );
  filter: blur(42px);
  animation: dash-spin 24s linear infinite;
  pointer-events: none;
}

.hero-copy {
  position: relative;
  z-index: 1;
  min-width: 0;
}

.hero-eyebrow {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  color: #7391ad;
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.22em;
}

.hero-live {
  position: relative;
  display: inline-flex;
  height: 7px;
  width: 7px;
}

.hero-live-ping {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: #34d399;
  opacity: 0.55;
  animation: dash-ping 1.8s ease-out infinite;
}

.hero-live-dot {
  position: relative;
  height: 7px;
  width: 7px;
  border-radius: 999px;
  background: #10b981;
}

.hero-date {
  margin-left: auto;
  color: #93a3b5;
  font-size: 10.5px;
  letter-spacing: 0.04em;
}

.hero-title {
  margin-top: 14px;
  color: #203247;
  font-family: 'huoxie', sans-serif;
  font-size: clamp(27px, 2.5vw, 38px);
  font-weight: normal;
  letter-spacing: 0.04em;
  line-height: 1.28;
}

.hero-title span {
  background: linear-gradient(120deg, #2563eb, #7c3aed 62%, #0ea5e9);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.hero-desc {
  max-width: 660px;
  margin-top: 12px;
  color: #6a7c90;
  font-size: 13px;
  line-height: 1.9;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  margin-top: 21px;
}

.hero-btn {
  display: inline-flex;
  height: 36px;
  align-items: center;
  gap: 7px;
  border: 1px solid transparent;
  border-radius: 11px;
  padding: 0 14px;
  font-size: 12.5px;
  transition:
    transform 0.2s ease,
    border-color 0.2s ease,
    background-color 0.2s ease,
    box-shadow 0.2s ease,
    color 0.2s ease;
}

.hero-btn:hover {
  transform: translateY(-2px);
}

.hero-btn:focus-visible,
.ai-link:focus-visible,
.feature-card:focus-visible {
  outline: 2px solid #93c5fd;
  outline-offset: 2px;
}

.hero-btn.is-primary {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: #fff;
  box-shadow: 0 12px 24px -14px rgba(37, 99, 235, 0.8);
}

.hero-btn.is-primary:hover {
  box-shadow: 0 16px 30px -14px rgba(37, 99, 235, 0.9);
}

.hero-btn.is-secondary {
  border-color: #dbeafe;
  background: #f8fbff;
  color: #35638f;
}

.hero-btn.is-secondary:hover {
  border-color: #bfdbfe;
  background: #eff7ff;
}

.hero-btn.is-ghost {
  border-color: #e8eef6;
  background: rgba(255, 255, 255, 0.7);
  color: #708196;
}

.hero-btn.is-ghost:hover {
  border-color: #d8e3ef;
  background: #fff;
  color: #475569;
}

.hero-btn-arrow {
  margin-left: 2px;
  transition: transform 0.2s ease;
}

.hero-btn:hover .hero-btn-arrow {
  transform: translateX(3px);
}

.hero-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 18px;
}

.hero-tags span {
  border: 1px solid #e8eef7;
  border-radius: 999px;
  padding: 3px 9px;
  background: rgba(255, 255, 255, 0.65);
  color: #8494a6;
  font-size: 10.5px;
}

/* 今日概览卡片 */
.hero-panel {
  position: relative;
  z-index: 1;
  align-self: start;
  border: 1px solid rgba(226, 236, 247, 0.9);
  border-radius: 18px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.72);
  box-shadow:
    0 18px 42px -38px rgba(30, 64, 100, 0.55),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
}

.hero-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #53677c;
  font-size: 12px;
  font-weight: 600;
}

.hero-panel-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.hero-refresh {
  display: grid;
  height: 22px;
  width: 22px;
  place-items: center;
  border: 1px solid #e6edf5;
  border-radius: 7px;
  background: #fbfdff;
  color: #94a3b4;
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease,
    color 0.2s ease;
}

.hero-refresh svg {
  height: 12px;
  width: 12px;
}

.hero-refresh:hover:not(:disabled) {
  border-color: #bfdbfe;
  background: #f2f9ff;
  color: #2563eb;
}

.hero-refresh:disabled {
  cursor: default;
  opacity: 0.6;
}

.hero-refresh svg.is-spinning {
  animation: dash-spin 0.85s linear infinite;
}

.hero-updated {
  margin-top: 3px;
  color: #a4b2c2;
  font-size: 9px;
}

.hero-live-pill {
  border-radius: 999px;
  padding: 1px 7px;
  background: #ecfdf5;
  color: #059669;
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.1em;
}

.today-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-top: 10px;
}

.today-item {
  display: flex;
  align-items: center;
  gap: 9px;
  border-radius: 10px;
  padding: 9px 7px;
  color: inherit;
  text-decoration: none;
  transition:
    background-color 0.2s ease,
    transform 0.2s ease;
}

.today-item:hover {
  background: #f7fbff;
  transform: translateX(2px);
}

.today-icon {
  display: grid;
  height: 30px;
  width: 30px;
  flex-shrink: 0;
  place-items: center;
  border-radius: 9px;
  background: var(--tone-soft, #eff6ff);
  color: var(--tone, #3b82f6);
}

.today-label {
  color: #5b6d81;
  font-size: 11.5px;
}

.today-hint {
  margin-top: 1px;
  color: #a2afbd;
  font-size: 9.5px;
}

.today-value {
  margin-left: auto;
  color: #2f4358;
  font-family: 'huoxie', sans-serif;
  font-size: 19px;
  font-variant-numeric: tabular-nums;
}

.hero-progress {
  margin-top: 12px;
  border-top: 1px dashed #e8eef6;
  padding-top: 12px;
}

.hero-progress-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #7b8da0;
  font-size: 10.5px;
}

.hero-progress-head b {
  color: #3b82f6;
  font-size: 11.5px;
}

.hero-progress-track {
  height: 6px;
  margin-top: 8px;
  overflow: hidden;
  border-radius: 999px;
  background: #eef4fb;
}

.hero-progress-bar {
  display: block;
  height: 100%;
  width: 0;
  border-radius: inherit;
  background: linear-gradient(90deg, #60a5fa, #7c3aed);
  transform-origin: left;
  animation: dash-progress 1.2s cubic-bezier(0.22, 0.61, 0.36, 1) both;
}

.hero-progress-hint {
  margin-top: 6px;
  color: #a4b2c2;
  font-size: 9.5px;
}

/* ==================== 加载失败提示 ==================== */
.dash-error {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 14px;
  border: 1px solid #fde68a;
  border-radius: 11px;
  padding: 9px 12px;
  background: #fffbeb;
  color: #b45309;
  font-size: 11px;
}

.dash-error button {
  border: 1px solid rgba(180, 83, 9, 0.24);
  border-radius: 999px;
  padding: 2px 10px;
  background: transparent;
  color: inherit;
  font-size: 10px;
}

/* ==================== 数字卡片 ==================== */
.dash-metrics {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-top: 16px;
}

.metric-card {
  position: relative;
  overflow: hidden;
  border: 1px solid #e8eef7;
  border-radius: 18px;
  padding: 17px 17px 16px;
  background: #ffffff;
  color: inherit;
  text-decoration: none;
  transition:
    transform 0.25s ease,
    border-color 0.25s ease,
    box-shadow 0.25s ease;
}

.metric-card:hover {
  transform: translateY(-4px);
  border-color: var(--tone-line, #dbeafe);
  box-shadow: 0 18px 36px -30px rgba(15, 23, 42, 0.35);
}

.metric-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.metric-icon {
  display: grid;
  height: 36px;
  width: 36px;
  place-items: center;
  border-radius: 11px;
  background: var(--tone-soft, #eff6ff);
  color: var(--tone, #3b82f6);
  transition: transform 0.25s ease;
}

.metric-card:hover .metric-icon {
  transform: rotate(-6deg) scale(1.06);
}

.metric-delta {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  border-radius: 999px;
  padding: 1px 7px;
  background: #f0fdf4;
  color: #16a34a;
  font-size: 9.5px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.metric-delta svg {
  height: 10px;
  width: 10px;
}

.metric-label {
  margin-top: 12px;
  color: #8494a6;
  font-size: 11px;
}

.metric-value {
  margin-top: 3px;
  color: #263a4e;
  font-family: 'huoxie', sans-serif;
  font-size: 30px;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
}

.metric-value span {
  margin-left: 2px;
  color: #9aa8b7;
  font-family: sans-serif;
  font-size: 11px;
}

.metric-hint {
  margin-top: 3px;
  color: #a7b4c2;
  font-size: 10px;
}

.metric-line {
  position: absolute;
  right: 17px;
  bottom: 0;
  left: 17px;
  height: 2px;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--tone, #3b82f6), transparent 80%);
  opacity: 0.45;
  transform-origin: left;
  animation: dash-progress 1s ease both;
}

/* ==================== AI 提示条 ==================== */
.dash-ai {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  margin-top: 16px;
  overflow: hidden;
  border: 1px solid #e6e9fb;
  border-radius: 18px;
  padding: 15px 18px;
  background:
    radial-gradient(120% 160% at 100% 0%, rgba(221, 214, 254, 0.32), transparent 55%),
    linear-gradient(90deg, #fbfaff, #f7faff 58%, #ffffff);
}

.ai-icon {
  display: grid;
  height: 38px;
  width: 38px;
  flex-shrink: 0;
  place-items: center;
  border-radius: 12px;
  background: linear-gradient(135deg, #6366f1, #3b82f6);
  color: #fff;
  box-shadow: 0 10px 22px -14px rgba(79, 70, 229, 0.85);
  animation: dash-pulse 2.8s ease-in-out infinite;
}

.ai-copy {
  min-width: 220px;
  flex: 1;
}

.ai-title {
  color: #43526a;
  font-size: 13px;
  font-weight: 600;
}

.ai-desc {
  margin-top: 2px;
  color: #8d9bab;
  font-size: 11px;
  line-height: 1.7;
}

.ai-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.ai-tags span {
  border: 1px solid #e6e5fb;
  border-radius: 999px;
  padding: 2px 8px;
  background: rgba(255, 255, 255, 0.7);
  color: #7a72b8;
  font-size: 9.5px;
}

.ai-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  color: #4f46e5;
  font-size: 11.5px;
  transition:
    color 0.2s ease,
    transform 0.2s ease;
}

.ai-link span {
  transition: transform 0.2s ease;
}

.ai-link:hover {
  color: #4338ca;
}

.ai-link:hover span {
  transform: translateX(3px);
}

/* ==================== 功能卡片 ==================== */
.dash-block {
  margin-top: 16px;
  border: 1px solid #e9eef6;
  border-radius: 22px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.82);
}

.section-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 15px;
}

.section-eyebrow {
  color: #8ba3ba;
  font-family: 'huoxie', sans-serif;
  font-size: 9.5px;
  letter-spacing: 0.28em;
}

.section-title {
  margin-top: 4px;
  color: #2c4056;
  font-family: 'huoxie', sans-serif;
  font-size: 22px;
  font-weight: normal;
  letter-spacing: 0.04em;
}

.section-desc {
  margin-top: 2px;
  color: #94a3b4;
  font-size: 11px;
}

.demo-pill {
  flex-shrink: 0;
  border: 1px solid #e7edf5;
  border-radius: 999px;
  padding: 3px 10px;
  background: #fbfdff;
  color: #99a8b8;
  font-size: 9.5px;
  letter-spacing: 0.04em;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.feature-card {
  position: relative;
  display: flex;
  min-height: 176px;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #e9eef6;
  border-radius: 17px;
  padding: 15px;
  background: #ffffff;
  transition:
    transform 0.25s ease,
    border-color 0.25s ease,
    box-shadow 0.25s ease;
}

.feature-card::before {
  content: '';
  position: absolute;
  top: -26px;
  right: -26px;
  height: 82px;
  width: 82px;
  border-radius: 999px;
  background: var(--tone-soft, #eff6ff);
  opacity: 0.7;
  transition: transform 0.35s ease;
}

.feature-card:hover {
  transform: translateY(-4px);
  border-color: var(--tone-line, #dbeafe);
  box-shadow: 0 20px 38px -32px rgba(15, 23, 42, 0.36);
}

.feature-card:hover::before {
  transform: scale(1.18);
}

.feature-top {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 8px;
}

.feature-icon {
  display: grid;
  height: 36px;
  width: 36px;
  place-items: center;
  border-radius: 11px;
  background: var(--tone-soft, #eff6ff);
  color: var(--tone, #3b82f6);
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease;
}

.feature-card:hover .feature-icon {
  transform: rotate(-6deg) scale(1.08);
  box-shadow: 0 8px 16px -12px var(--tone, #3b82f6);
}

.feature-tag {
  border-radius: 999px;
  padding: 1px 7px;
  background: var(--tone-soft, #eff6ff);
  color: var(--tone-strong, #2563eb);
  font-size: 9px;
}

.feature-arrow {
  margin-left: auto;
  color: #c2cedb;
  font-size: 14px;
  transition:
    color 0.2s ease,
    transform 0.2s ease;
}

.feature-card:hover .feature-arrow {
  color: var(--tone, #3b82f6);
  transform: translate(2px, -2px);
}

.feature-title {
  position: relative;
  z-index: 1;
  margin-top: 12px;
  color: #3e5267;
  font-family: 'huoxie', sans-serif;
  font-size: 16px;
  font-weight: normal;
  letter-spacing: 0.03em;
}

.feature-desc {
  position: relative;
  z-index: 1;
  margin-top: 5px;
  color: #8b9aab;
  font-size: 10.5px;
  line-height: 1.7;
}

.feature-link {
  position: relative;
  z-index: 1;
  margin-top: auto;
  padding-top: 10px;
  color: var(--tone-strong, #2563eb);
  font-size: 10px;
  opacity: 0.8;
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.feature-card:hover .feature-link {
  opacity: 1;
  transform: translateX(2px);
}

/* ==================== 图表 ==================== */
.dash-charts {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(300px, 0.85fr);
  gap: 16px;
  margin-top: 16px;
}

.dash-card {
  position: relative;
  overflow: hidden;
  border: 1px solid #e8eef7;
  border-radius: 20px;
  padding: 19px;
  background: #ffffff;
  transition:
    border-color 0.25s ease,
    box-shadow 0.25s ease;
}

.dash-card:hover {
  border-color: #dbe7f4;
  box-shadow: 0 22px 46px -42px rgba(15, 23, 42, 0.4);
}

.card-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.card-title {
  margin-top: 4px;
  color: #30455b;
  font-family: 'huoxie', sans-serif;
  font-size: 19px;
  font-weight: normal;
  letter-spacing: 0.04em;
}

.card-desc {
  margin-top: 2px;
  color: #9aa8b7;
  font-size: 10.5px;
}

.card-head-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
}

.range-switch {
  display: inline-flex;
  gap: 1px;
  border: 1px solid #e6edf5;
  border-radius: 8px;
  padding: 2px;
  background: #fbfdff;
}

.range-switch button {
  border: none;
  border-radius: 6px;
  padding: 3px 7px;
  background: transparent;
  color: #93a3b4;
  font-size: 9.5px;
  transition:
    background-color 0.2s ease,
    color 0.2s ease,
    box-shadow 0.2s ease;
}

.range-switch button:hover {
  color: #3b82f6;
}

.range-switch button.is-active {
  background: #eff6ff;
  color: #2563eb;
  box-shadow: inset 0 0 0 1px rgba(59, 130, 246, 0.1);
}

.chart-box {
  height: 290px;
  margin-top: 12px;
}

.chart-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  border-top: 1px dashed #edf2f8;
  padding-top: 10px;
  color: #94a3b4;
  font-size: 10px;
}

.chart-legend {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.legend-dot {
  height: 7px;
  width: 7px;
  border-radius: 999px;
  background: #3b82f6;
}

.chart-foot b {
  color: #50657a;
  font-weight: 600;
}

.chart-up {
  color: #16a34a;
}

.chart-down {
  color: #d97706;
}

.chart-more {
  margin-left: auto;
  color: #3b82f6;
  font-size: 10px;
  text-decoration: none;
  transition: color 0.2s ease;
}

.chart-more:hover {
  color: #1d4ed8;
}

.dash-chart-empty {
  display: flex;
  min-height: 270px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  border: 1px dashed #e6edf5;
  border-radius: 13px;
  padding: 24px 18px;
  background: #fbfdff;
  text-align: center;
}

.dash-chart-empty-icon {
  display: grid;
  height: 38px;
  width: 38px;
  place-items: center;
  border-radius: 11px;
  background: linear-gradient(135deg, #eff6ff, #f5f3ff);
  color: #8ba3ba;
  font-size: 16px;
}

.dash-chart-empty p {
  margin-top: 3px;
  color: #64748b;
  font-family: 'huoxie', sans-serif;
  font-size: 14px;
}

.dash-chart-empty span:not(.dash-chart-empty-icon) {
  max-width: 330px;
  color: #a0adbb;
  font-size: 10px;
  line-height: 1.7;
}

.dash-chart-empty a {
  margin-top: 5px;
  color: #3b82f6;
  font-size: 10px;
  text-decoration: none;
}

.dash-list-empty {
  display: grid;
  min-height: 160px;
  place-items: center;
  border: 1px dashed #e6edf5;
  border-radius: 11px;
  color: #a0adbb;
  font-size: 11px;
}

.donut-box {
  position: relative;
  height: 218px;
  margin-top: 4px;
}

.donut-center {
  position: absolute;
  top: 50%;
  left: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.donut-center span {
  color: #9aa8b7;
  font-size: 9.5px;
  letter-spacing: 0.05em;
}

.donut-center strong {
  margin: 2px 0;
  color: #2f4358;
  font-family: 'huoxie', sans-serif;
  font-size: 30px;
  font-weight: normal;
  font-variant-numeric: tabular-nums;
  line-height: 1;
}

.compose-legend {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin-top: 7px;
}

.compose-row {
  display: flex;
  align-items: center;
  gap: 7px;
  border-radius: 8px;
  padding: 2px 4px;
  color: #7b8da0;
  font-size: 10.5px;
  transition: background-color 0.2s ease;
}

.compose-row:hover,
.compose-row.is-active {
  background: #f5f9ff;
}

.compose-row.is-active {
  box-shadow: inset 0 0 0 1px rgba(59, 130, 246, 0.08);
}

.compose-dot {
  height: 7px;
  width: 7px;
  flex-shrink: 0;
  border-radius: 999px;
}

.compose-name {
  min-width: 0;
  flex: 1;
}

.compose-row b {
  color: #4b6076;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.compose-row em {
  width: 34px;
  color: #a4b1bf;
  font-size: 9.5px;
  font-style: normal;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

/* ==================== 动态 + 目标 ==================== */
.dash-bottom {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(300px, 0.8fr);
  gap: 16px;
  margin-top: 16px;
}

.activity-list {
  display: flex;
  flex-direction: column;
  margin-top: 11px;
}

.activity-item {
  display: flex;
  align-items: center;
  gap: 10px;
  border-radius: 10px;
  padding: 9px 7px;
  color: inherit;
  text-decoration: none;
  transition:
    background-color 0.2s ease,
    transform 0.2s ease;
}

.activity-item:hover {
  background: #f9fcff;
  transform: translateX(2px);
}

.activity-icon {
  display: grid;
  height: 30px;
  width: 30px;
  flex-shrink: 0;
  place-items: center;
  border-radius: 9px;
  background: var(--tone-soft, #eff6ff);
  color: var(--tone, #3b82f6);
}

.activity-title {
  color: #4d6175;
  font-size: 11.5px;
}

.activity-desc {
  margin-top: 1px;
  overflow: hidden;
  color: #99a7b6;
  font-size: 10px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.activity-time {
  flex-shrink: 0;
  color: #adb9c6;
  font-size: 9px;
  font-variant-numeric: tabular-nums;
}

.goal-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 18px;
}

.goal-row {
  display: block;
  margin: -4px -6px;
  border-radius: 10px;
  padding: 4px 6px;
  color: inherit;
  text-decoration: none;
  transition: background-color 0.2s ease;
}

.goal-row:hover {
  background: #f9fcff;
}

.goal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #748699;
  font-size: 10.5px;
}

.goal-head b {
  color: #4b6076;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.goal-head em {
  color: #a7b4c1;
  font-size: 9.5px;
  font-style: normal;
  font-weight: 400;
}

.goal-track {
  height: 7px;
  margin-top: 6px;
  overflow: hidden;
  border-radius: 999px;
  background: #eef3f9;
}

.goal-bar {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--tone, #3b82f6), var(--tone-light, #93c5fd));
  animation: dash-grow 1.25s cubic-bezier(0.22, 0.61, 0.36, 1) both;
}

.goal-tip {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 18px;
  border: 1px dashed #e7edf5;
  border-radius: 11px;
  padding: 9px 10px;
  background: #fbfdff;
}

.goal-tip-icon {
  font-size: 16px;
}

.goal-tip p {
  color: #9aa8b7;
  font-size: 10px;
  line-height: 1.6;
}

.metric-card:focus-visible,
.today-item:focus-visible,
.activity-item:focus-visible,
.goal-row:focus-visible,
.chart-more:focus-visible {
  outline: 2px solid #93c5fd;
  outline-offset: 2px;
}

.dash-foot {
  padding: 18px 4px 4px;
  color: #b1bdc9;
  font-size: 9.5px;
  letter-spacing: 0.03em;
  text-align: center;
}

/* ==================== 色调 ==================== */
.tone-blue {
  --tone: #3b82f6;
  --tone-strong: #2563eb;
  --tone-soft: #eff6ff;
  --tone-line: #dbeafe;
  --tone-light: #93c5fd;
}

.tone-violet {
  --tone: #8b5cf6;
  --tone-strong: #7c3aed;
  --tone-soft: #f5f3ff;
  --tone-line: #ede9fe;
  --tone-light: #c4b5fd;
}

.tone-amber {
  --tone: #d97706;
  --tone-strong: #b45309;
  --tone-soft: #fffbeb;
  --tone-line: #fef3c7;
  --tone-light: #fcd34d;
}

.tone-rose {
  --tone: #e11d48;
  --tone-strong: #be123c;
  --tone-soft: #fff1f2;
  --tone-line: #ffe4e6;
  --tone-light: #fda4af;
}

.tone-teal {
  --tone: #0d9488;
  --tone-strong: #0f766e;
  --tone-soft: #f0fdfa;
  --tone-line: #ccfbf1;
  --tone-light: #5eead4;
}

.tone-sky {
  --tone: #0284c7;
  --tone-strong: #0369a1;
  --tone-soft: #f0f9ff;
  --tone-line: #e0f2fe;
  --tone-light: #7dd3fc;
}

.tone-indigo {
  --tone: #6366f1;
  --tone-strong: #4338ca;
  --tone-soft: #eef2ff;
  --tone-line: #e0e7ff;
  --tone-light: #a5b4fc;
}

.tone-cyan {
  --tone: #0891b2;
  --tone-strong: #0e7490;
  --tone-soft: #ecfeff;
  --tone-line: #cffafe;
  --tone-light: #67e8f9;
}

/* ==================== 黑夜模式 ==================== */
.dark .admin-dashboard {
  border-color: #1e293b;
  background: #0b1220;
  color: #cbd5e1;
  box-shadow: 0 24px 60px -52px rgba(0, 0, 0, 0.9);
}

.dark .dash-grid {
  opacity: 0.55;
  background-image:
    linear-gradient(rgba(148, 163, 184, 0.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(148, 163, 184, 0.045) 1px, transparent 1px);
}

.dark .dash-orb {
  opacity: 0.32;
}

.dark .dash-hero {
  border-color: #1e2d42;
  background:
    radial-gradient(120% 150% at 100% 0%, rgba(37, 99, 235, 0.18), transparent 56%),
    linear-gradient(135deg, #101b2c 0%, #0d1726 55%, #0b1422 100%);
}

.dark .hero-aurora {
  opacity: 0.3;
}

.dark .hero-eyebrow,
.dark .hero-date {
  color: #70859c;
}

.dark .hero-title {
  color: #e2e8f0;
}

.dark .hero-desc {
  color: #8fa1b5;
}

.dark .hero-btn.is-secondary {
  border-color: #263a52;
  background: rgba(17, 28, 44, 0.72);
  color: #a9c3da;
}

.dark .hero-btn.is-ghost {
  border-color: #223047;
  background: rgba(17, 28, 44, 0.5);
  color: #7f93a8;
}

.dark .hero-tags span {
  border-color: #223047;
  background: rgba(17, 28, 44, 0.6);
  color: #7f93a8;
}

.dark .hero-panel {
  border-color: #223047;
  background: rgba(15, 26, 42, 0.64);
  box-shadow: 0 18px 42px -38px rgba(0, 0, 0, 0.9);
}

.dark .hero-live-pill {
  background: rgba(16, 185, 129, 0.14);
  color: #6ee7b7;
}

.dark .hero-refresh {
  border-color: #26384f;
  background: rgba(17, 28, 44, 0.65);
  color: #71849a;
}

.dark .hero-refresh:hover:not(:disabled) {
  border-color: #3b82f6;
  background: rgba(37, 99, 235, 0.16);
  color: #93c5fd;
}

.dark .hero-updated {
  color: #64748b;
}

.dark .dash-error {
  border-color: rgba(245, 158, 11, 0.28);
  background: rgba(120, 53, 15, 0.2);
  color: #fcd34d;
}

.dark .hero-panel-head,
.dark .today-value {
  color: #cbd5e1;
}

.dark .today-item:hover,
.dark .activity-item:hover,
.dark .goal-row:hover,
.dark .compose-row:hover,
.dark .compose-row.is-active {
  background: rgba(30, 48, 70, 0.45);
}

.dark .today-label,
.dark .activity-title,
.dark .goal-head b {
  color: #b6c4d4;
}

.dark .today-hint,
.dark .activity-desc,
.dark .activity-time,
.dark .goal-head,
.dark .goal-head em,
.dark .goal-tip p {
  color: #71849a;
}

.dark .hero-progress {
  border-color: #223047;
}

.dark .hero-progress-track,
.dark .goal-track {
  background: #162337;
}

.dark .metric-card,
.dark .feature-card,
.dark .dash-card,
.dark .dash-ai {
  border-color: #1e2d42;
  background: #0f1a2a;
}

.dark .dash-block {
  border-color: #1e2d42;
  background: rgba(12, 21, 35, 0.82);
}

.dark .dash-card:hover,
.dark .metric-card:hover,
.dark .feature-card:hover {
  border-color: #2b405a;
}

.dark .metric-label,
.dark .card-desc,
.dark .section-desc,
.dark .feature-desc,
.dark .compose-row,
.dark .chart-foot {
  color: #7c8da3;
}

.dark .metric-value,
.dark .section-title,
.dark .card-title,
.dark .feature-title,
.dark .donut-center strong {
  color: #dbe6f2;
}

.dark .metric-value span {
  color: #64748b;
}

.dark .metric-hint {
  color: #65798e;
}

.dark .metric-delta {
  background: rgba(16, 185, 129, 0.12);
  color: #6ee7b7;
}

.dark .dash-ai {
  background:
    radial-gradient(120% 160% at 100% 0%, rgba(76, 29, 149, 0.18), transparent 55%),
    linear-gradient(90deg, #111a2b, #0f1a2a 58%, #0f1a2a);
}

.dark .ai-title {
  color: #c7d6e6;
}

.dark .ai-desc {
  color: #7c8da3;
}

.dark .ai-tags span,
.dark .demo-pill {
  border-color: #26384f;
  background: rgba(17, 28, 44, 0.65);
  color: #8398ae;
}

.dark .ai-link {
  color: #a5b4fc;
}

.dark .dash-card .demo-pill {
  color: #6f8298;
}

.dark .donut-center span,
.dark .compose-row em,
.dark .dash-foot {
  color: #64748b;
}

.dark .compose-row b,
.dark .chart-foot b {
  color: #a9b9ca;
}

.dark .compose-row:hover {
  background: rgba(30, 48, 70, 0.4);
}

.dark .chart-foot {
  border-color: #1c2a3d;
}

.dark .dash-chart-empty,
.dark .dash-list-empty {
  border-color: #223047;
  background: rgba(17, 28, 44, 0.5);
}

.dark .dash-chart-empty-icon {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.14), rgba(139, 92, 246, 0.12));
  color: #7189a2;
}

.dark .dash-chart-empty p {
  color: #9eafc1;
}

.dark .dash-chart-empty span:not(.dash-chart-empty-icon),
.dark .dash-list-empty {
  color: #66798e;
}

.dark .dash-chart-empty a {
  color: #93c5fd;
}

.dark .chart-up {
  color: #4ade80;
}

.dark .chart-down {
  color: #fbbf24;
}

.dark .chart-more {
  color: #93c5fd;
}

.dark .feature-arrow {
  color: #40536b;
}

.dark .range-switch {
  border-color: #26384f;
  background: rgba(17, 28, 44, 0.65);
}

.dark .range-switch button {
  color: #71849a;
}

.dark .range-switch button:hover {
  color: #93c5fd;
}

.dark .range-switch button.is-active {
  background: rgba(59, 130, 246, 0.16);
  color: #93c5fd;
  box-shadow: inset 0 0 0 1px rgba(96, 165, 250, 0.1);
}

.dark .goal-tip {
  border-color: #223047;
  background: rgba(17, 28, 44, 0.5);
}

.dark .tone-blue {
  --tone: #60a5fa;
  --tone-strong: #93c5fd;
  --tone-soft: rgba(59, 130, 246, 0.14);
  --tone-line: rgba(96, 165, 250, 0.22);
  --tone-light: #3b82f6;
}

.dark .tone-violet {
  --tone: #a78bfa;
  --tone-strong: #c4b5fd;
  --tone-soft: rgba(139, 92, 246, 0.14);
  --tone-line: rgba(167, 139, 250, 0.22);
  --tone-light: #7c3aed;
}

.dark .tone-amber {
  --tone: #fbbf24;
  --tone-strong: #fcd34d;
  --tone-soft: rgba(217, 119, 6, 0.14);
  --tone-line: rgba(251, 191, 36, 0.2);
  --tone-light: #b45309;
}

.dark .tone-rose {
  --tone: #fb7185;
  --tone-strong: #fda4af;
  --tone-soft: rgba(225, 29, 72, 0.14);
  --tone-line: rgba(251, 113, 133, 0.2);
  --tone-light: #be123c;
}

.dark .tone-teal {
  --tone: #2dd4bf;
  --tone-strong: #5eead4;
  --tone-soft: rgba(13, 148, 136, 0.14);
  --tone-line: rgba(45, 212, 191, 0.2);
  --tone-light: #0f766e;
}

.dark .tone-sky {
  --tone: #38bdf8;
  --tone-strong: #7dd3fc;
  --tone-soft: rgba(2, 132, 199, 0.14);
  --tone-line: rgba(56, 189, 248, 0.2);
  --tone-light: #0369a1;
}

.dark .tone-indigo {
  --tone: #818cf8;
  --tone-strong: #a5b4fc;
  --tone-soft: rgba(99, 102, 241, 0.14);
  --tone-line: rgba(129, 140, 248, 0.2);
  --tone-light: #4338ca;
}

.dark .tone-cyan {
  --tone: #22d3ee;
  --tone-strong: #67e8f9;
  --tone-soft: rgba(8, 145, 178, 0.14);
  --tone-line: rgba(34, 211, 238, 0.2);
  --tone-light: #0e7490;
}

/* ==================== 动画 ==================== */
@keyframes dash-rise {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes dash-float {
  0%,
  100% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    transform: translate3d(0, -18px, 0) scale(1.04);
  }
}

@keyframes dash-spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes dash-ping {
  0% {
    transform: scale(1);
    opacity: 0.55;
  }
  80%,
  100% {
    transform: scale(2.6);
    opacity: 0;
  }
}

@keyframes dash-pulse {
  0%,
  100% {
    transform: scale(1);
    box-shadow: 0 10px 22px -14px rgba(79, 70, 229, 0.85);
  }
  50% {
    transform: scale(1.05);
    box-shadow: 0 14px 30px -14px rgba(79, 70, 229, 0.95);
  }
}

@keyframes dash-progress {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}

@keyframes dash-grow {
  from {
    width: 0;
  }
}

/* ==================== 响应式 ==================== */
@media (max-width: 1180px) {
  .dash-hero {
    grid-template-columns: minmax(0, 1fr) 290px;
  }

  .feature-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .dash-charts,
  .dash-bottom {
    grid-template-columns: minmax(0, 1fr);
  }

  .donut-box {
    height: 240px;
  }
}

@media (max-width: 900px) {
  .dash-shell {
    padding: 16px;
  }

  .dash-hero {
    grid-template-columns: minmax(0, 1fr);
    padding: 22px;
  }

  .hero-panel {
    max-width: 480px;
  }

  .dash-metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .dash-ai {
    align-items: flex-start;
  }

  .ai-tags {
    order: 3;
  }

  .ai-link {
    margin-left: auto;
  }
}

@media (max-width: 640px) {
  .admin-dashboard {
    border-radius: 18px;
  }

  .dash-shell {
    padding: 12px;
  }

  .dash-hero,
  .dash-block,
  .dash-card {
    border-radius: 17px;
  }

  .dash-hero {
    padding: 18px;
  }

  .hero-title {
    font-size: 26px;
  }

  .hero-actions {
    gap: 7px;
  }

  .hero-btn {
    padding: 0 11px;
    font-size: 11.5px;
  }

  .dash-metrics,
  .feature-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .metric-card {
    padding: 15px;
  }

  .dash-block,
  .dash-card {
    padding: 15px;
  }

  .chart-box {
    height: 245px;
  }

  .donut-box {
    height: 220px;
  }

  .chart-up {
    margin-left: 0;
  }

  .ai-link {
    margin-left: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .dash-rise,
  .dash-orb,
  .hero-aurora,
  .hero-live-ping,
  .ai-icon,
  .hero-progress-bar,
  .metric-line,
  .goal-bar {
    animation: none;
  }

  .hero-btn,
  .metric-card,
  .feature-card,
  .dash-card,
  .activity-item,
  .today-item,
  .feature-icon,
  .feature-arrow,
  .feature-link,
  .ai-link span {
    transition: none;
  }

  .hero-btn:hover,
  .metric-card:hover,
  .feature-card:hover,
  .activity-item:hover {
    transform: none;
  }
}
</style>
