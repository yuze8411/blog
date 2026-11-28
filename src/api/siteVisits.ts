import { supabase } from '@/api/supabase'

let warningLogged = false

/**
 * 等浏览器空闲后再发送访问记录，不阻塞页面首屏和路由切换。
 * 不支持 requestIdleCallback 的浏览器退化为一个短延时。
 */
function waitForIdle(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve()

  return new Promise((resolve) => {
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(() => resolve(), { timeout: 2000 })
      return
    }

    window.setTimeout(resolve, 600)
  })
}

/**
 * 记录一次公开页面访问。
 * 真正的累加逻辑在 record_site_visit() 里，游客没有直接改表权限；
 * 这里只做 fire-and-forget，失败不影响前台阅读。
 */
export async function recordSiteVisit(): Promise<void> {
  // 用 requestIdleCallback 把请求放到空闲时间，避免和页面渲染抢资源
  await waitForIdle()

  try {
    const { error } = await supabase.rpc('record_site_visit')
    if (error) throw error
  } catch {
    if (!warningLogged) {
      warningLogged = true
    }
  }
}
