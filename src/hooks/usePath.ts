import { useCallback, useEffect, useState } from 'react'

const APP_BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, '')

function getAppPath(pathname: string): string {
  if (!APP_BASE_PATH) return pathname
  if (pathname === APP_BASE_PATH) return '/'
  if (pathname.startsWith(`${APP_BASE_PATH}/`)) {
    return pathname.slice(APP_BASE_PATH.length)
  }
  return pathname
}

function getAppHref(path: string): string {
  return `${APP_BASE_PATH}${path === '/' ? '/' : path}`
}

export function usePath() {
  const [path, setPath] = useState(() => getAppPath(window.location.pathname))

  useEffect(() => {
    const onPop = () => setPath(getAppPath(window.location.pathname))
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const navigate = useCallback((to: string) => {
    window.history.pushState(null, '', getAppHref(to))
    setPath(getAppPath(window.location.pathname))
  }, [])

  return { path, navigate }
}
