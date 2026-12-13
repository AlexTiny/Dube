import { useCallback, useEffect, useState } from 'react'

const KEY = 'cat-auto-compare'
export const COMPARE_MAX = 3

function read() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(parsed) ? parsed.slice(0, COMPARE_MAX) : []
  } catch {
    return []
  }
}

/* Lista de vehicule de comparat (max 3), păstrată pe dispozitiv. */
export function useCompare() {
  const [ids, setIds] = useState(read)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(ids))
    } catch {
      /* mod privat */
    }
  }, [ids])

  useEffect(() => {
    if (!notice) return undefined
    const timer = window.setTimeout(() => setNotice(''), 3500)
    return () => window.clearTimeout(timer)
  }, [notice])

  const toggle = useCallback((id) => {
    setIds((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id)
      if (current.length >= COMPARE_MAX) {
        setNotice(`Poți compara cel mult ${COMPARE_MAX} vehicule. Scoate unul din listă.`)
        return current
      }
      return [...current, id]
    })
  }, [])

  const clear = useCallback(() => setIds([]), [])

  return { ids, toggle, clear, notice }
}
