/*
 * Rulează după `vite build`. Generează:
 *  - dist/duba/<slug>/index.html pentru fiecare vehicul publicat, cu titlu,
 *    descriere, imagine de distribuire și date structurate proprii
 *    (Google și WhatsApp/Facebook văd conținutul fără să ruleze JavaScript);
 *  - pagina principală cu lista de vehicule în HTML;
 *  - dist/200.html (pentru rutele aplicației pe Surge);
 *  - dist/sitemap.xml și linia Sitemap din robots.txt.
 * Dacă Supabase nu răspunde, build-ul nu eșuează: se generează doar
 * paginile de bază.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { loadEnv } from 'vite'
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_TITLE,
  dealerJsonLd,
  vehicleDescription,
  vehicleJsonLd,
  vehiclePath,
  vehicleTitle,
} from '../src/lib/seoData.js'
import { formatKm, formatPrice, formatYear, vehicleName } from '../src/lib/format.js'

const root = process.cwd()
const dist = path.join(root, 'dist')
const env = loadEnv('production', root, '')
const SITE_URL = (env.VITE_SITE_URL || 'https://dube.surge.sh').replace(/\/+$/, '')
const SUPABASE_URL = env.VITE_SUPABASE_URL
const SUPABASE_KEY = env.VITE_SUPABASE_PUBLISHABLE_KEY

const LEGAL_PAGES = [
  { path: '/legal/confidentialitate', title: 'Politica de confidențialitate | CAT Courier Auto' },
  { path: '/legal/cookies', title: 'Politica de cookies | CAT Courier Auto' },
  { path: '/legal/termeni', title: 'Termeni și condiții | CAT Courier Auto' },
  { path: '/legal/date-companie', title: 'Date companie | CAT Courier Auto' },
]

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function jsonLdTag(data) {
  // „</” nu are voie să apară în <script>
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`
}

async function fetchVehicles() {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.warn('[prerender] Lipsesc VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY — sar peste paginile vehiculelor.')
    return []
  }

  const url =
    `${SUPABASE_URL}/rest/v1/vehicles?select=*` +
    '&is_published=eq.true&order=sort_order.asc,created_at.desc'

  try {
    const response = await fetch(url, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
      signal: AbortSignal.timeout(20000),
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const data = await response.json()
    return Array.isArray(data) ? data.filter((vehicle) => vehicle.slug) : []
  } catch (error) {
    console.warn(`[prerender] Nu am putut citi vehiculele (${error.message}). Continui fără ele.`)
    return []
  }
}

function setTag(html, pattern, replacement) {
  if (!pattern.test(html)) return html
  return html.replace(pattern, replacement)
}

function renderPage(template, { title, description, url, image, jsonLd = [], content = '', robots }) {
  let html = template
  html = setTag(html, /<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
  html = setTag(html, /<meta\s+name="description"[\s\S]*?\/>/, `<meta name="description" content="${escapeHtml(description)}" />`)
  if (robots) html = setTag(html, /<meta name="robots" content="[^"]*" \/>/, `<meta name="robots" content="${robots}" />`)

  if (url) {
    html = setTag(html, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${escapeHtml(url)}" />`)
    html = setTag(html, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${escapeHtml(url)}" />`)
  } else {
    html = html.replace(/\s*<link rel="canonical" href="[^"]*" \/>/, '')
  }

  html = setTag(html, /<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${escapeHtml(title)}" />`)
  html = setTag(html, /<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${escapeHtml(description)}" />`)
  html = setTag(html, /<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${escapeHtml(title)}" />`)
  html = setTag(html, /<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${escapeHtml(description)}" />`)

  if (image) {
    html = setTag(html, /<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="${escapeHtml(image)}" />`)
    html = setTag(html, /<meta name="twitter:image" content="[^"]*" \/>/, `<meta name="twitter:image" content="${escapeHtml(image)}" />`)
    // dimensiunile fixe sunt valabile doar pentru og-image.jpg
    if (!image.endsWith('/og-image.jpg')) {
      html = html.replace(/\s*<meta property="og:image:(width|height)" content="\d+" \/>/g, '')
    }
  }

  html = html.replace('<!--seo-jsonld-->', jsonLd.map(jsonLdTag).join('\n    '))
  html = html.replace('<!--seo-content-->', content)
  return html
}

function vehicleCardHtml(vehicle) {
  const href = vehiclePath(vehicle)
  return `<li><a href="${escapeHtml(href)}">${escapeHtml(vehicleName(vehicle))}</a> — ${escapeHtml(
    [formatYear(vehicle), formatKm(vehicle), formatPrice(vehicle), vehicle.status].filter(Boolean).join(', '),
  )}</li>`
}

function homeContent(vehicles) {
  return `<div class="seoFallback"><h1>CAT Courier Auto — autoturisme și autoutilitare rulate în Călărași</h1>
<p>${escapeHtml(DEFAULT_DESCRIPTION)}</p>
${vehicles.length ? `<h2>Vehicule disponibile</h2><ul>${vehicles.map(vehicleCardHtml).join('')}</ul>` : ''}
<p>Telefon: <a href="tel:+40799600001">+40 799 600 001</a></p></div>`
}

function vehicleContent(vehicle) {
  const specs = [
    ['An', formatYear(vehicle)],
    ['Kilometraj', formatKm(vehicle)],
    ['Motor', vehicle.engine],
    ['Putere', vehicle.power],
    ['Combustibil', vehicle.fuel],
    ['Cutie', vehicle.gearbox],
    ['Tracțiune', vehicle.traction],
    ['Preț', formatPrice(vehicle)],
    ['Disponibilitate', vehicle.status],
  ].filter(([, value]) => value)

  const images = (vehicle.images || [])
    .slice(0, 1)
    .map((src) => `<img src="${escapeHtml(src)}" alt="${escapeHtml(vehicleName(vehicle))}" />`)
    .join('')

  return `<div class="seoFallback"><p><a href="/">← Stoc CAT Courier Auto</a></p>
<h1>${escapeHtml(vehicleName(vehicle))}</h1>${images}
<dl>${specs.map(([label, value]) => `<dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd>`).join('')}</dl>
${vehicle.description ? `<p>${escapeHtml(vehicle.description)}</p>` : ''}
<p>Telefon: <a href="tel:+40799600001">+40 799 600 001</a></p></div>`
}

async function writePage(routePath, html) {
  const dir = path.join(dist, routePath)
  await mkdir(dir, { recursive: true })
  await writeFile(path.join(dir, 'index.html'), html)
}

function sitemapXml(entries) {
  const today = new Date().toISOString().slice(0, 10)
  const urls = entries
    .map(
      ({ loc, lastmod = today, priority }) =>
        `  <url>\n    <loc>${escapeHtml(loc)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <priority>${priority}</priority>\n  </url>`,
    )
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

async function main() {
  const template = await readFile(path.join(dist, 'index.html'), 'utf8')
  const vehicles = await fetchVehicles()
  const dealer = dealerJsonLd(SITE_URL)
  const ogImage = `${SITE_URL}/og-image.jpg`

  // Fallback pentru rutele aplicației (favorite, admin, linkuri necunoscute)
  await writeFile(
    path.join(dist, '200.html'),
    renderPage(template, { title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION, image: ogImage, jsonLd: [dealer] }),
  )

  const home = renderPage(template, {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    url: `${SITE_URL}/`,
    image: ogImage,
    jsonLd: [
      dealer,
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'CAT Courier Auto',
        url: `${SITE_URL}/`,
        inLanguage: 'ro-RO',
      },
    ],
    content: homeContent(vehicles),
  })
  await writeFile(path.join(dist, 'index.html'), home)

  for (const page of LEGAL_PAGES) {
    await writePage(
      page.path,
      renderPage(template, { title: page.title, description: DEFAULT_DESCRIPTION, url: `${SITE_URL}${page.path}`, image: ogImage, jsonLd: [dealer] }),
    )
  }

  for (const vehicle of vehicles) {
    const routePath = vehiclePath(vehicle)
    const url = `${SITE_URL}${routePath}`
    await writePage(
      decodeURIComponent(routePath),
      renderPage(template, {
        title: vehicleTitle(vehicle),
        description: vehicleDescription(vehicle),
        url,
        image: vehicle.images?.[0] || ogImage,
        jsonLd: [dealer, vehicleJsonLd(vehicle, SITE_URL)],
        content: vehicleContent(vehicle),
      }),
    )
  }

  const entries = [
    { loc: `${SITE_URL}/`, priority: '1.0' },
    ...vehicles.map((vehicle) => ({
      loc: `${SITE_URL}${vehiclePath(vehicle)}`,
      lastmod: (vehicle.updated_at || vehicle.created_at || '').slice(0, 10) || undefined,
      priority: vehicle.status === 'Vândut' ? '0.3' : '0.8',
    })),
    ...LEGAL_PAGES.map((page) => ({ loc: `${SITE_URL}${page.path}`, priority: '0.2' })),
  ]
  await writeFile(path.join(dist, 'sitemap.xml'), sitemapXml(entries))

  const robotsPath = path.join(dist, 'robots.txt')
  const robots = await readFile(robotsPath, 'utf8')
  await writeFile(robotsPath, `${robots.trimEnd()}\n\nSitemap: ${SITE_URL}/sitemap.xml\n`)

  console.log(`[prerender] ${vehicles.length} pagini de vehicule, sitemap cu ${entries.length} adrese, pentru ${SITE_URL}`)
}

main().catch((error) => {
  console.error('[prerender] Eroare:', error)
  process.exitCode = 1
})
