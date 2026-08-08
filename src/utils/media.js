// 解析帖子 media 字段（后端返回的是 JSON 数组字符串，兼容已是数组的情况）
export const parseMedia = (media) => {
  if (!media) return []
  if (Array.isArray(media)) return media
  try {
    return JSON.parse(media)
  } catch {
    return []
  }
}
