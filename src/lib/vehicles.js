import { SUPABASE_KEY, SUPABASE_URL } from './config'

const CACHE_KEY = 'cat-auto-stock-cache-v1'
const TIMEOUT_MS = 12000

const PUBLIC_COLUMNS = [
  'id',
  'slug',
  'vehicle_type',
  'vin',
  'first_registration_date',
  'brand',
  'model',
  'year',
  'month',
  'km',
  'price',
  'currency',
  'fuel',
  'gearbox',
  'power',
  'engine',
  'traction',
  'status',
  'description',
  'features',
  'images',
  'sort_order',
  'created_at',
  'updated_at',
].join(',')

/*
 * Site-ul public citește stocul printr-un singur GET simplu la Supabase,
 * fără biblioteca supabase-js (care e încărcată doar în Admin).
 */
export async function fetchPublicVehicles() {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error('Lipsesc datele de conectare Supabase.')
  }

  const url =
    `${SUPABASE_URL}/rest/v1/vehicles?select=${PUBLIC_COLUMNS}` +
    '&is_published=eq.true&order=sort_order.asc,created_at.desc'

  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS)

  try {
    const response = await fetch(url, {
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
      },
      signal: controller.signal,
      credentials: 'omit',
    })

    if (!response.ok) {
      throw new Error(`Supabase a răspuns cu ${response.status}`)
    }

    const data = await response.json()
    const vehicles = Array.isArray(data) ? data : []
    writeCache(vehicles)
    return vehicles
  } finally {
    window.clearTimeout(timer)
  }
}

export function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed?.vehicles)) return null
    return parsed
  } catch {
    return null
  }
}

function writeCache(vehicles) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), vehicles }))
  } catch {
    /* spațiu plin sau mod privat: ignorăm */
  }
}
