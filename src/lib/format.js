import { VAT_RATE } from './config.js'

export function formatNumber(value) {
  if (value === null || value === undefined || value === '') return ''
  return Number(value).toLocaleString('ro-RO')
}

export function hasValue(value) {
  return value !== null && value !== undefined && value !== ''
}

export function formatKm(vehicle) {
  if (!hasValue(vehicle?.km)) return 'Kilometraj în curs de actualizare'
  return `${formatNumber(vehicle.km)} km`
}

export function currencySymbol(vehicle) {
  return vehicle?.currency === 'RON' ? 'lei' : '€'
}

export function hasPrice(vehicle) {
  return hasValue(vehicle?.price) && Number(vehicle.price) !== 0
}

export function formatPrice(vehicle) {
  if (!hasPrice(vehicle)) return 'Preț la cerere'
  return `${formatNumber(vehicle.price)} ${currencySymbol(vehicle)} + TVA ${VAT_RATE}%`
}

export function formatPriceShort(vehicle) {
  if (!hasPrice(vehicle)) return 'Preț la cerere'
  return `${formatNumber(vehicle.price)} ${currencySymbol(vehicle)}`
}

export function formatYear(vehicle) {
  if (!vehicle?.year) return '—'
  if (!vehicle.month) return String(vehicle.year)
  return `${String(vehicle.month).padStart(2, '0')}/${vehicle.year}`
}

export function formatFirstRegistration(vehicle) {
  if (!vehicle?.first_registration_date) return 'În curs de actualizare'

  try {
    const date = new Date(`${vehicle.first_registration_date}T00:00:00`)
    return new Intl.DateTimeFormat('ro-RO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(date)
  } catch {
    return vehicle.first_registration_date
  }
}

export function vehicleTypeLabel(vehicle) {
  return vehicle?.vehicle_type === 'Autoturism' ? 'Autoturism' : 'Autoutilitară'
}

export function vehicleName(vehicle) {
  return `${vehicle?.brand || ''} ${vehicle?.model || ''}`.trim()
}

export function statusClass(status) {
  if (status === 'Rezervat') return 'reserved'
  if (status === 'Vândut') return 'sold'
  return 'available'
}

export function statusPriority(status) {
  if (status === 'În stoc') return 0
  if (status === 'Rezervat') return 1
  return 2
}

export function getTwoHourBucket() {
  return Math.floor(Date.now() / (2 * 60 * 60 * 1000))
}

export function getVisitorSeed() {
  const key = 'cat-auto-visitor-seed'

  try {
    let seed = localStorage.getItem(key)

    if (!seed) {
      seed =
        window.crypto && window.crypto.randomUUID
          ? window.crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`
      localStorage.setItem(key, seed)
    }

    return seed
  } catch {
    return `${Date.now()}-${Math.random()}`
  }
}

export function hashString(value) {
  let hash = 2166136261

  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }

  return hash >>> 0
}

export function recommendedScore(vehicle, bucket, visitorSeed) {
  return hashString(`${visitorSeed}|${bucket}|${vehicle.id}`)
}

export function slugify(value) {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function safeFilename(value) {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
}

export function storagePathFromUrl(url) {
  if (!url) return null
  const marker = '/storage/v1/object/public/vehicle-images/'
  const index = url.indexOf(marker)
  if (index === -1) return null
  return decodeURIComponent(url.slice(index + marker.length))
}

export function vehicleAnalyticsData(vehicle, location) {
  return {
    pageKey: vehicle ? 'vehicle' : undefined,
    vehicleId: vehicle?.id,
    vehicleSlug: vehicle?.slug,
    vehicleName: vehicle ? vehicleName(vehicle) : undefined,
    location,
  }
}

export function prefersReducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

export function scrollBehavior() {
  return prefersReducedMotion() ? 'auto' : 'smooth'
}
