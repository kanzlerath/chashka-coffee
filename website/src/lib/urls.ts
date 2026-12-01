export function withTrailingSlash(href: string) {
  if (!href || /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(href)) return href
  const match = href.match(/^([^?#]*)([?#].*)?$/)
  if (!match) return href
  const [, pathname, suffix = ''] = match
  if (pathname === '/' || pathname.endsWith('/') || /\.[^/]+$/.test(pathname)) return href
  return `${pathname}/${suffix}`
}
