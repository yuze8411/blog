import { supabase } from '@/api/supabase'

export type SimpleCommentStatus = 'approved' | 'pending' | 'rejected'

export interface AdminCommentDailyPoint {
  date: string
  label: string
  article: number
  essay: number
}

export interface AdminCommentTopArticle {
  id: string
  title: string
  slug: string
  count: number
}

export interface AdminRecentComment {
  id: string
  type: 'article' | 'essay'
  nickname: string
  content: string
  status: SimpleCommentStatus
  createdAt: string
  targetTitle: string
}

export interface AdminCommentStats {
  articleTotal: number
  essayTotal: number
  pendingTotal: number
  todayTotal: number
  approvedTotal: number
  rejectedTotal: number
  daily: AdminCommentDailyPoint[]
  topArticles: AdminCommentTopArticle[]
  recentComments: AdminRecentComment[]
  essayAvailable: boolean
}

interface RawCommentRow {
  id: string
  post_id?: string | null
  essay_id?: string | null
  nickname: string
  content: string
  status: string
  created_at: string
}

interface RawPostTitleRow {
  id: string
  title: string
  slug: string
}

interface RawEssayTitleRow {
  id: string
  title: string
}

function dateKey(value: Date) {
  const pad = (number: number) => String(number).padStart(2, '0')
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`
}

function recentDays(count: number) {
  const now = new Date()
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (count - 1 - index))
    return {
      date: dateKey(date),
      label: `${date.getMonth() + 1}/${date.getDate()}`,
    }
  })
}

function normalizeStatus(value: string): SimpleCommentStatus {
  if (value === 'approved') return 'approved'
  if (value === 'pending') return 'pending'
  return 'rejected'
}

/** 后台评论数据页需要的全部聚合结果 */
export async function fetchAdminCommentStats(): Promise<AdminCommentStats> {
  const [articleResult, essayResult, postResult, essayTitleResult] = await Promise.all([
    supabase
      .from('comments')
      .select('id, post_id, nickname, content, status, created_at')
      .order('created_at', { ascending: false })
      .limit(3000),
    supabase
      .from('essay_comments')
      .select('id, essay_id, nickname, content, status, created_at')
      .order('created_at', { ascending: false })
      .limit(3000),
    supabase.from('posts').select('id, title, slug'),
    supabase.from('essays').select('id, title'),
  ])

  if (articleResult.error) throw articleResult.error
  if (postResult.error) throw postResult.error

  const essayAvailable = !essayResult.error
  const articleRows = (articleResult.data ?? []) as RawCommentRow[]
  const essayRows = essayAvailable ? ((essayResult.data ?? []) as RawCommentRow[]) : []
  const postRows = (postResult.data ?? []) as RawPostTitleRow[]
  const essayTitleRows = essayTitleResult.error
    ? []
    : ((essayTitleResult.data ?? []) as RawEssayTitleRow[])

  const postMap = new Map(postRows.map((post) => [post.id, post]))
  const essayMap = new Map(essayTitleRows.map((essay) => [essay.id, essay]))

  const days: AdminCommentDailyPoint[] = recentDays(14).map((day) => ({
    ...day,
    article: 0,
    essay: 0,
  }))
  const dayMap = new Map(days.map((day) => [day.date, day]))
  const todayKey = dateKey(new Date())

  let pendingTotal = 0
  let todayTotal = 0
  let approvedTotal = 0
  let rejectedTotal = 0

  const articleTopMap = new Map<string, number>()

  const allRecent = [
    ...articleRows.map((row) => ({ ...row, type: 'article' as const })),
    ...essayRows.map((row) => ({ ...row, type: 'essay' as const })),
  ]

  for (const row of articleRows) {
    const status = normalizeStatus(row.status)
    if (status === 'approved') {
      approvedTotal += 1
      if (row.post_id) articleTopMap.set(row.post_id, (articleTopMap.get(row.post_id) ?? 0) + 1)
    } else if (status === 'pending') {
      pendingTotal += 1
    } else {
      rejectedTotal += 1
    }

    const created = new Date(row.created_at)
    if (Number.isNaN(created.getTime())) continue
    const key = dateKey(created)
    if (key === todayKey) todayTotal += 1
    const bucket = dayMap.get(key)
    if (bucket) bucket.article += 1
  }

  for (const row of essayRows) {
    const status = normalizeStatus(row.status)
    if (status === 'approved') approvedTotal += 1
    else if (status === 'pending') pendingTotal += 1
    else rejectedTotal += 1

    const created = new Date(row.created_at)
    if (Number.isNaN(created.getTime())) continue
    const key = dateKey(created)
    if (key === todayKey) todayTotal += 1
    const bucket = dayMap.get(key)
    if (bucket) bucket.essay += 1
  }

  const topArticles = [...articleTopMap.entries()]
    .map(([id, count]) => {
      const post = postMap.get(id)
      return {
        id,
        title: post?.title ?? '文章已删除',
        slug: post?.slug ?? '',
        count,
      }
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)

  const recentComments = allRecent
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 6)
    .map((row) => {
      const targetTitle =
        row.type === 'article'
          ? (postMap.get(row.post_id ?? '')?.title ?? '文章已删除')
          : (essayMap.get(row.essay_id ?? '')?.title ?? '随笔已删除')

      return {
        id: row.id,
        type: row.type,
        nickname: row.nickname,
        content: row.content,
        status: normalizeStatus(row.status),
        createdAt: row.created_at,
        targetTitle,
      }
    })

  return {
    articleTotal: articleRows.length,
    essayTotal: essayRows.length,
    pendingTotal,
    todayTotal,
    approvedTotal,
    rejectedTotal,
    daily: days,
    topArticles,
    recentComments,
    essayAvailable,
  }
}
