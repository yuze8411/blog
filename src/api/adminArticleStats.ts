import { supabase } from '@/api/supabase'

export interface AdminArticleMonthlyPoint {
  key: string
  label: string
  count: number
}

export interface AdminArticleCategoryPoint {
  name: string
  value: number
}

export interface AdminArticleTopItem {
  id: string
  title: string
  slug: string
  viewCount: number
  commentCount: number
  publishedAt: string | null
}

export interface AdminArticleStatus {
  visible: number
  hidden: number
  drafts: number
}

export interface AdminArticleStats {
  published: number
  visible: number
  hidden: number
  drafts: number
  totalViews: number
  averageViews: number
  totalComments: number
  monthly: AdminArticleMonthlyPoint[]
  categories: AdminArticleCategoryPoint[]
  topArticles: AdminArticleTopItem[]
  status: AdminArticleStatus
}

interface RawAdminPostRow {
  id: string
  title: string
  slug: string
  is_published: boolean
  is_visible: boolean
  view_count: number | null
  published_at: string | null
  created_at: string
  category_id: number | null
}

interface RawCategoryRow {
  id: number
  name: string
}

interface RawApprovedCommentRow {
  post_id: string | null
  status: string
}

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function recentMonths(count: number) {
  const now = new Date()
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (count - 1 - index), 1)
    return {
      key: monthKey(date),
      label: `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}`,
      count: 0,
    }
  })
}

/** 后台文章数据页需要的全部聚合结果 */
export async function fetchAdminArticleStats(): Promise<AdminArticleStats> {
  const [postResult, categoryResult, commentResult] = await Promise.all([
    supabase
      .from('posts')
      .select(
        'id, title, slug, is_published, is_visible, view_count, published_at, created_at, category_id',
      ),
    supabase.from('categories').select('id, name'),
    supabase.from('comments').select('post_id, status').eq('status', 'approved'),
  ])

  if (postResult.error) throw postResult.error
  if (categoryResult.error) throw categoryResult.error
  if (commentResult.error) throw commentResult.error

  const posts = (postResult.data ?? []) as RawAdminPostRow[]
  const categoryMap = new Map(
    ((categoryResult.data ?? []) as RawCategoryRow[]).map((category) => [
      category.id,
      category.name,
    ]),
  )

  const commentCountMap = new Map<string, number>()
  for (const row of (commentResult.data ?? []) as RawApprovedCommentRow[]) {
    if (!row.post_id) continue
    commentCountMap.set(row.post_id, (commentCountMap.get(row.post_id) ?? 0) + 1)
  }

  const publishedPosts = posts.filter((post) => post.is_published)
  const visiblePosts = publishedPosts.filter((post) => post.is_visible)
  const hiddenPosts = publishedPosts.filter((post) => !post.is_visible)
  const draftPosts = posts.filter((post) => !post.is_published)

  const totalViews = publishedPosts.reduce((total, post) => total + Number(post.view_count ?? 0), 0)
  const totalComments = publishedPosts.reduce(
    (total, post) => total + (commentCountMap.get(post.id) ?? 0),
    0,
  )

  const months = recentMonths(12)
  const monthMap = new Map(months.map((month) => [month.key, month]))

  for (const post of publishedPosts) {
    const raw = post.published_at ?? post.created_at
    const date = new Date(raw)
    if (Number.isNaN(date.getTime())) continue
    const bucket = monthMap.get(monthKey(date))
    if (bucket) bucket.count += 1
  }

  const categoryCountMap = new Map<string, number>()
  for (const post of publishedPosts) {
    const name =
      (post.category_id !== null ? categoryMap.get(post.category_id) : null)?.trim() || '未分类'
    categoryCountMap.set(name, (categoryCountMap.get(name) ?? 0) + 1)
  }

  const categories = [...categoryCountMap.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)

  // 排行榜只放前台可见的文章，避免点进去详情页却打不开
  const topArticles = [...visiblePosts]
    .sort((a, b) => Number(b.view_count ?? 0) - Number(a.view_count ?? 0))
    .slice(0, 8)
    .map((post) => ({
      id: post.id,
      title: post.title,
      slug: post.slug,
      viewCount: Number(post.view_count ?? 0),
      commentCount: commentCountMap.get(post.id) ?? 0,
      publishedAt: post.published_at,
    }))

  return {
    published: publishedPosts.length,
    visible: visiblePosts.length,
    hidden: hiddenPosts.length,
    drafts: draftPosts.length,
    totalViews,
    averageViews: publishedPosts.length > 0 ? Math.round(totalViews / publishedPosts.length) : 0,
    totalComments,
    monthly: months,
    categories,
    topArticles,
    status: {
      visible: visiblePosts.length,
      hidden: hiddenPosts.length,
      drafts: draftPosts.length,
    },
  }
}
