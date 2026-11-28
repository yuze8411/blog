/** 后台数据页分类图表的固定色板 */
export const CATEGORY_CHART_COLORS = [
  '#4f8edc',
  '#8b7bd8',
  '#e0a45e',
  '#dd8ba1',
  '#5bb8a5',
  '#7f9bb5',
  '#b7a35a',
  '#b97f9a',
]

/**
 * 按分类名取色，保证分类重新排序时颜色不会跟着排名变化。
 * 颜色始终跟着分类本身走，刷新和筛选前后更容易对照。
 */
export function categoryChartColor(name: string) {
  let hash = 0
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return CATEGORY_CHART_COLORS[hash % CATEGORY_CHART_COLORS.length] ?? CATEGORY_CHART_COLORS[0]!
}
