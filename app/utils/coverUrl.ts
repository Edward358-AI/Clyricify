export function formatCoverUrl(url?: string | null, source?: string, size = 96): string {
  if (!url) return ''
  const httpsUrl = url.replace(/^http:\/\//i, 'https://')
  if (source === 'netease' && !httpsUrl.includes('?param=')) {
    return `${httpsUrl}?param=${size}y${size}`
  }
  return httpsUrl
}
