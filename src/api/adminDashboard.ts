import { supabase } from '@/api/supabase'
import { fetchSiteStats } from '@/api/stats'

export interface DashboardCompositionItem {
  name: string
  value: number
}

export interface DashboardTrendPoint {
  date: string
  label: string
  count: number
}

export type DashboardActivityType =
  'article' | 'essay' | 'article-comment' | 'essay-comment' | 'message' | 'travel'

export interface DashboardActivity {
  id: string
  type: DashboardActivityType
  title: string
  desc: string
  createdAt: string
  to: string
}

export interface AdminDashboardData {
  counts: {
    articles: number
    publishedArticles: number
    essays: number
    publishedEssays: number
    articleComments: number
    essayComments: number
    messages: number
    travelImages: number
    totalViews: number
    pendingComments: number
    pendingMessages: number
  }
  today: {
    visits: number
    comments: number
    published: number
  }
  month: {
    content: number
    target: number
    remaining: number
    percent: number
  }
  week: {
    articles: number
    essays: number
    comments: number
  }
  deltas: {
    articles: number
    essays: number
    comments: number
    messages: number
  }
  trend: DashboardTrendPoint[]
  trendAvailable: boolean
  composition: DashboardCompositionItem[]
  activities: DashboardActivity[]
  updatedAt: string
}

interface RawPostRow {
  id: string
  title: string
  is_published: boolean
  is_visible: boolean
  published_at: string | null
  created_at: string
  updated_at: string
}

interface RawEssayRow {
  id: string
  title: string
  is_published: boolean
  is_visible: boolean
  published_at: string | null
  created_at: string
  updated_at: string
}

interface RawArticleCommentRow {
  id: string
  post_id: string
  nickname: string
  content: string
  status: string
  created_at: string
}

interface RawEssayCommentRow {
  id: string
  essay_id: string
  nickname: string
  content: string
  status: string
  created_at: string
}

interface RawMessageRow {
  id: string
  nickname: string
  content: string
  status: string
  created_at: string
}

interface RawTravelRow {
  id: string
  img_introduction: string
  created_at: string
}

interface RawDailyRow {
  visit_date: string
  view_count: number | null
}

const MONTH_CONTENT_TARGET = 12

function dateKey(date: Date) {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function recentDays(count: number) {
  const today = new Date()
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() - (count - 1 - index),
    )
    return {
      date: dateKey(date),
      label: `${date.getMonth() + 1}/${date.getDate()}`,
    }
  })
}

function startOfWeek(date: Date) {
  const offset = (date.getDay() + 6) % 7
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - offset)
}

function isToday(value: string, today: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return false
  return dateKey(date) === today
}

function isThisMonth(value: string, key: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return false
  return monthKey(date) === key
}

/** 后台首页需要的全站汇总数据 */
export async function fetchAdminDashboardData(): Promise<AdminDashboardData> {
  const days = recentDays(14)
  const startDate = days[0]?.date ?? dateKey(new Date())

  const [
    postResult,
    essayResult,
    articleCommentResult,
    essayCommentResult,
    messageResult,
    travelResult,
    siteStats,
    dailyResult,
  ] = await Promise.all([
    supabase
      .from('posts')
      .select('id, title, is_published, is_visible, published_at, created_at, updated_at')
      .order('updated_at', { ascending: false }),
    supabase
      .from('essays')
      .select('id, title, is_published, is_visible, published_at, created_at, updated_at')
      .order('updated_at', { ascending: false }),
    supabase
      .from('comments')
      .select('id, post_id, nickname, content, status, created_at')
      .order('created_at', { ascending: false }),
    supabase
      .from('essay_comments')
      .select('id, essay_id, nickname, content, status, created_at')
      .order('created_at', { ascending: false }),
    supabase
      .from('messages')
      .select('id, nickname, content, status, created_at')
      .order('created_at', { ascending: false }),
    supabase
      .from('travel_images')
      .select('id, img_introduction, created_at')
      .order('created_at', { ascending: false }),
    fetchSiteStats(),
    supabase
      .from('site_visit_daily')
      .select('visit_date, view_count')
      .gte('visit_date', startDate)
      .order('visit_date', { ascending: true }),
  ])

  if (postResult.error) throw postResult.error
  if (essayResult.error) throw essayResult.error
  if (articleCommentResult.error) throw articleCommentResult.error
  if (essayCommentResult.error) throw essayCommentResult.error
  if (messageResult.error) throw messageResult.error
  if (travelResult.error) throw travelResult.error

  const posts = (postResult.data ?? []) as RawPostRow[]
  const essays = (essayResult.data ?? []) as RawEssayRow[]
  const articleComments = (articleCommentResult.data ?? []) as RawArticleCommentRow[]
  const essayComments = (essayCommentResult.data ?? []) as RawEssayCommentRow[]
  const messages = (messageResult.data ?? []) as RawMessageRow[]
  const travelImages = (travelResult.data ?? []) as RawTravelRow[]

  const now = new Date()
  const today = dateKey(now)
  const thisMonth = monthKey(now)
  const weekStart = startOfWeek(now).getTime()

  const publishedPosts = posts.filter((post) => post.is_published)
  const visiblePosts = publishedPosts.filter((post) => post.is_visible)
  const publishedEssays = essays.filter((essay) => essay.is_published)
  const visibleEssays = publishedEssays.filter((essay) => essay.is_visible)

  const dailyMap = new Map<string, number>()
  if (!dailyResult.error) {
    for (const row of (dailyResult.data ?? []) as RawDailyRow[]) {
      dailyMap.set(row.visit_date, Number(row.view_count ?? 0))
    }
  }

  const trend = days.map((day) => ({
    ...day,
    count: dailyMap.get(day.date) ?? 0,
  }))

  const todayVisits = dailyMap.get(today) ?? 0
  const todayComments = [...articleComments, ...essayComments].filter((row) =>
    isToday(row.created_at, today),
  ).length
  const todayPublished =
    publishedPosts.filter((post) => post.published_at && isToday(post.published_at, today)).length +
    publishedEssays.filter((essay) => essay.published_at && isToday(essay.published_at, today))
      .length

  const monthContent =
    publishedPosts.filter((post) => post.published_at && isThisMonth(post.published_at, thisMonth))
      .length +
    publishedEssays.filter(
      (essay) => essay.published_at && isThisMonth(essay.published_at, thisMonth),
    ).length

  const weekArticles = publishedPosts.filter(
    (post) => post.published_at && new Date(post.published_at).getTime() >= weekStart,
  ).length
  const weekEssays = publishedEssays.filter(
    (essay) => essay.published_at && new Date(essay.published_at).getTime() >= weekStart,
  ).length
  const weekComments = [...articleComments, ...essayComments].filter(
    (row) => new Date(row.created_at).getTime() >= weekStart,
  ).length

  const pendingComments = [...articleComments, ...essayComments].filter(
    (row) => row.status === 'pending',
  ).length
  const pendingMessages = messages.filter((message) => message.status === 'pending').length
  const approvedMessages = messages.filter((message) => message.status === 'approved').length
  const messagesToday = messages.filter((message) => isToday(message.created_at, today)).length

  const postTitleMap = new Map(posts.map((post) => [post.id, post.title]))
  const essayTitleMap = new Map(essays.map((essay) => [essay.id, essay.title]))

  const activityPool: DashboardActivity[] = [
    ...posts.slice(0, 3).map((post) => ({
      id: `article-${post.id}`,
      type: 'article' as const,
      title: post.is_published ? '文章已发布' : '文章草稿已更新',
      desc: post.title,
      createdAt: post.updated_at ?? post.published_at ?? post.created_at,
      to: '/admin/manage/articles',
    })),
    ...essays.slice(0, 3).map((essay) => ({
      id: `essay-${essay.id}`,
      type: 'essay' as const,
      title: essay.is_published ? '随笔已更新' : '随笔草稿已保存',
      desc: essay.title,
      createdAt: essay.updated_at ?? essay.published_at ?? essay.created_at,
      to: '/admin/manage/essays',
    })),
    ...articleComments.slice(0, 2).map((comment) => ({
      id: `article-comment-${comment.id}`,
      type: 'article-comment' as const,
      title: '收到文章评论',
      desc: `${comment.nickname} 评论了《${postTitleMap.get(comment.post_id) ?? '一篇文章'}》`,
      createdAt: comment.created_at,
      to: '/admin/manage/comments',
    })),
    ...essayComments.slice(0, 2).map((comment) => ({
      id: `essay-comment-${comment.id}`,
      type: 'essay-comment' as const,
      title: '收到随笔评论',
      desc: `${comment.nickname} 评论了《${essayTitleMap.get(comment.essay_id) ?? '一篇随笔'}》`,
      createdAt: comment.created_at,
      to: '/admin/manage/comments',
    })),
    ...messages.slice(0, 2).map((message) => ({
      id: `message-${message.id}`,
      type: 'message' as const,
      title: '收到新留言',
      desc: `${message.nickname}：${message.content}`,
      createdAt: message.created_at,
      to: '/admin/manage/messages',
    })),
    ...travelImages.slice(0, 2).map((image) => ({
      id: `travel-${image.id}`,
      type: 'travel' as const,
      title: '新增旅行照片',
      desc: image.img_introduction?.trim() || '查看新的旅行记录',
      createdAt: image.created_at,
      to: '/admin/manage/travel',
    })),
  ]

  const activities = activityPool
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4)

  const composition = [
    { name: '技术文章', value: visiblePosts.length },
    { name: '生活随笔', value: visibleEssays.length },
    { name: '旅行记录', value: travelImages.length },
    { name: '留言互动', value: approvedMessages },
  ]

  return {
    counts: {
      articles: posts.length,
      publishedArticles: publishedPosts.length,
      essays: essays.length,
      publishedEssays: publishedEssays.length,
      articleComments: articleComments.length,
      essayComments: essayComments.length,
      messages: messages.length,
      travelImages: travelImages.length,
      totalViews: Number(siteStats?.view_count ?? 0),
      pendingComments,
      pendingMessages,
    },
    today: {
      visits: todayVisits,
      comments: todayComments,
      published: todayPublished,
    },
    month: {
      content: monthContent,
      target: MONTH_CONTENT_TARGET,
      remaining: Math.max(0, MONTH_CONTENT_TARGET - monthContent),
      percent: Math.min(100, Math.round((monthContent / MONTH_CONTENT_TARGET) * 100)),
    },
    week: {
      articles: weekArticles,
      essays: weekEssays,
      comments: weekComments,
    },
    deltas: {
      articles: publishedPosts.filter(
        (post) => post.published_at && isThisMonth(post.published_at, thisMonth),
      ).length,
      essays: publishedEssays.filter(
        (essay) => essay.published_at && isThisMonth(essay.published_at, thisMonth),
      ).length,
      comments: todayComments,
      messages: messagesToday,
    },
    trend,
    trendAvailable: !dailyResult.error,
    composition,
    activities,
    updatedAt: now.toISOString(),
  }
}
