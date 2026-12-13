import { SITE_URL } from './config'
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_TITLE,
  OG_IMAGE_PATH,
  vehicleDescription,
  vehicleJsonLd,
  vehicleTitle,
} from './seoData'

function setMeta(attribute, key, content) {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`)

  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }

  element.setAttribute('content', content)
}

function setCanonical(href) {
  let element = document.head.querySelector('link[rel="canonical"]')

  if (!element) {
    element = document.createElement('link')
    element.setAttribute('rel', 'canonical')
    document.head.appendChild(element)
  }

  element.setAttribute('href', href)
}

function setPageJsonLd(data) {
  const id = 'page-jsonld'
  document.getElementById(id)?.remove()
  if (!data) return

  const script = document.createElement('script')
  script.type = 'application/ld+json'
  script.id = id
  script.textContent = JSON.stringify(data)
  document.head.appendChild(script)
}

const PAGE_TITLES = {
  favorites: 'Vehicule favorite | CAT Courier Auto',
  compare: 'Compară vehicule | CAT Courier Auto',
  privacy: 'Politica de confidențialitate | CAT Courier Auto',
  cookies: 'Politica de cookies | CAT Courier Auto',
  terms: 'Termeni și condiții | CAT Courier Auto',
  company: 'Date companie | CAT Courier Auto',
  admin: 'Administrare | CAT Courier Auto',
  notFound: 'Pagina nu a fost găsită | CAT Courier Auto',
}

/* Actualizează titlul, descrierea, canonical, Open Graph și datele
 * structurate la fiecare schimbare de pagină. */
export function updateSeo(route, vehicle) {
  const path = window.location.pathname
  let title = DEFAULT_TITLE
  let description = DEFAULT_DESCRIPTION
  let image = `${SITE_URL}${OG_IMAGE_PATH}`
  let jsonLd = null
  let robots = 'index, follow, max-image-preview:large, max-snippet:-1'

  if (route.page === 'vehicle' && vehicle) {
    title = vehicleTitle(vehicle)
    description = vehicleDescription(vehicle)
    if (vehicle.images?.[0]) image = vehicle.images[0]
    jsonLd = vehicleJsonLd(vehicle, SITE_URL)
  } else if (PAGE_TITLES[route.page]) {
    title = PAGE_TITLES[route.page]
  }

  if (route.page === 'admin' || route.page === 'favorites' || route.page === 'compare' || route.page === 'notFound') {
    robots = 'noindex, nofollow'
  }

  document.title = title
  setMeta('name', 'description', description)
  setMeta('name', 'robots', robots)
  setMeta('property', 'og:title', title)
  setMeta('property', 'og:description', description)
  setMeta('property', 'og:url', `${SITE_URL}${path}`)
  setMeta('property', 'og:image', image)
  setMeta('name', 'twitter:title', title)
  setMeta('name', 'twitter:description', description)
  setMeta('name', 'twitter:image', image)
  setCanonical(`${SITE_URL}${path}`)
  setPageJsonLd(jsonLd)
}
