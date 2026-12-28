import { useEffect, useState } from 'react'

export function parseHash(): string {
  const hash = window.location.hash.replace(/^#\/?/, '')
  return hash === '' ? '/' : `/${hash}`
}

export function useHashRoute(): string {
  const [route, setRoute] = useState(parseHash)

  useEffect(() => {
    const onChange = () => setRoute(parseHash())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return route
}
