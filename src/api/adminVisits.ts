import { supabase } from '@/api/supabase'
import { fetchSiteStats } from '@/api/stats'

/** 每日访问折线图上的一个点 */
export interface AdminVisitDailyPoint {
  date: string
  label: string
  count: number
}

/** 分类浏览量 */
export interface AdminVisitCategory {
  name: string
  value: number
}

/** 浏览量最高的文章 */
export interface AdminVisitTopArticle {
  id: string
  title: string
  slug: string
  viewCount: number
}

export interface AdminVisitStats {
  /** 文章累计浏览量（posts.view_count 总和） */
  totalViews: number
  /** 今天记录到的访问量 */
  todayVisits: number
  /** 最近 7 天访问量 */
  weekVisits: number
  articleCount: number
  averageViews: number
  daily: AdminVisitDailyPoint[]
  categories: AdminVisitCategory[]
  topArticles: AdminVisitTopArticle[]
  /** site_visit_daily 是否可用；没执行第 15 段 SQL 时为 false */
  dailyAvailable: boolean
}

interface RawPostViewRow {
  id: string
  title: string
  slug: string
  view_count: number | null
  category_name: string | null
  published_at: string | null
}

interface RawDailyVisitRow {
  visit_date: string
  view_count: number | null
}

function localDateKey(date: Date) {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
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
      date: localDateKey(date),
      label: `${date.getMonth() + 1}/${date.getDate()}`,
    }
  })
}

/** 后台访问统计所需的数据 */
export async function fetchAdminVisitStats(): Promise<AdminVisitStats> {
  const days = recentDays(14)
  const startDate = days[0]?.date ?? localDateKey(new Date())

  const [siteStats, postResult, dailyResult] = await Promise.all([
    fetchSiteStats(),
    supabase
      .from('posts_public')
      .select('id, title, slug, view_count, category_name, published_at')
      .order('view_count', { ascending: false })
      .limit(1000),
    supabase
      .from('site_visit_daily')
      .select('visit_date, view_count')
      .gte('visit_date', startDate)
      .order('visit_date', { ascending: true }),
  ])

  if (postResult.error) throw postResult.error

  const posts = (postResult.data ?? []) as RawPostViewRow[]
  const dailyAvailable = !dailyResult.error
  const dailyMap = new Map<string, number>()

  if (dailyAvailable) {
    for (const row of (dailyResult.data ?? []) as RawDailyVisitRow[]) {
      dailyMap.set(row.visit_date, Number(row.view_count ?? 0))
    }
  }

  const daily = days.map((day) => ({
    ...day,
    count: dailyMap.get(day.date) ?? 0,
  }))

  const todayKey = localDateKey(new Date())
  const todayVisits = dailyMap.get(todayKey) ?? 0
  const weekVisits = daily.slice(-7).reduce((total, day) => total + day.count, 0)

  const articleCount = siteStats?.article_count ?? posts.length
  const postViews = posts.reduce((total, post) => total + Number(post.view_count ?? 0), 0)
  const totalViews = Number(siteStats?.view_count ?? postViews)
  const averageViews = articleCount > 0 ? Math.round(totalViews / articleCount) : 0

  const categoryMap = new Map<string, number>()
  for (const post of posts) {
    const name = post.category_name?.trim() || '未分类'
    categoryMap.set(name, (categoryMap.get(name) ?? 0) + Number(post.view_count ?? 0))
  }
  const categories = [...categoryMap.entries()]
    .map(([name, value]) => ({ name, value }))
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value)

  const topArticles = posts.slice(0, 8).map((post) => ({
    id: post.id,
    title: post.title,
    slug: post.slug,
    viewCount: Number(post.view_count ?? 0),
  }))

  return {
    totalViews,
    todayVisits,
    weekVisits,
    articleCount,
    averageViews,
    daily,
    categories,
    topArticles,
    dailyAvailable,
  }
}
