import { useEffect, useState } from 'react'
import { scrollBehavior } from './format'

/*
 * Rute reale (/duba/slug) în loc de #/duba/slug, ca Google să poată
 * indexa fiecare vehicul. Linkurile vechi cu # sunt redirecționate.
 */

function parsePath(pathname) {
  const path = (pathname || '/').replace(/\/+$/, '') || '/'

  if (path.startsWith('/duba/')) {
    return { page: 'vehicle', slug: decodeURIComponent(path.slice('/duba/'.length)) }
  }

  if (path === '/favorite') return { page: 'favorites' }
  if (path === '/comparare') return { page: 'compare' }
  if (path === '/admin') return { page: 'admin' }
  if (path === '/legal/confidentialitate') return { page: 'privacy' }
  if (path === '/legal/cookies') return { page: 'cookies' }
  if (path === '/legal/termeni') return { page: 'terms' }
  if (path === '/legal/date-companie') return { page: 'company' }
  if (path === '/') return { page: 'home' }

  return { page: 'notFound' }
}

export function migrateLegacyHash() {
  const { hash } = window.location
  if (!hash.startsWith('#/')) return

  const path = hash.slice(1)
  window.history.replaceState(null, '', path)
}

const listeners = new Set()

function notify() {
  listeners.forEach((listener) => listener())
}

export function navigate(path, { replace = false } = {}) {
  const current = `${window.location.pathname}${window.location.search}`
  if (path === current) {
    window.scrollTo({ top: 0, behavior: scrollBehavior() })
    return
  }

  if (replace) window.history.replaceState(null, '', path)
  else window.history.pushState(null, '', path)

  notify()
}

export function useRoute() {
  const [route, setRoute] = useState(() => parsePath(window.location.pathname))

  useEffect(() => {
    const update = () => setRoute(parsePath(window.location.pathname))
    listeners.add(update)
    window.addEventListener('popstate', update)

    return () => {
      listeners.delete(update)
      window.removeEventListener('popstate', update)
    }
  }, [])

  return route
}

/* Click pe link intern: navigare fără reîncărcare, dar păstrăm
 * comportamentul normal pentru tab nou, Ctrl/Cmd+click etc. */
export function handleLinkClick(event, path, onNavigate) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return
  }

  event.preventDefault()
  onNavigate?.()
  navigate(path)
}

export function goSection(id) {
  const scroll = () => {
    document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
  }

  if (parsePath(window.location.pathname).page === 'home') {
    scroll()
    return
  }

  navigate('/')
  window.setTimeout(scroll, 120)
}
