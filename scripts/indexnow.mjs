/*
 * IndexNow: anunță imediat Bing (și Yandex, Seznam, Naver) despre paginile
 * site-ului, după fiecare publicare. Bing alimentează și căutările din
 * ChatGPT și Copilot. Google nu folosește IndexNow; pentru Google contează
 * sitemap.xml trimis în Search Console.
 * Rulare: node scripts/indexnow.mjs (după build, cu dist/sitemap.xml).
 */
import { readFile } from 'node:fs/promises'
import path from 'node:path'

const root = process.cwd()
const SITE_URL = (process.env.VITE_SITE_URL || 'https://dube.catcourier.ro').replace(/\/+$/, '')

async function main() {
  const key = (await readFile(path.join(root, 'scripts', 'indexnow-key.txt'), 'utf8')).trim()
  const sitemap = await readFile(path.join(root, 'dist', 'sitemap.xml'), 'utf8')
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((match) => match[1].replace(/&amp;/g, '&'))
    .filter((url) => url.startsWith(SITE_URL))

  if (urls.length === 0) {
    console.log('[indexnow] Nicio adresă în sitemap.')
    return
  }

  const host = new URL(SITE_URL).host
  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host, key, keyLocation: `${SITE_URL}/${key}.txt`, urlList: urls }),
    signal: AbortSignal.timeout(20000),
  })

  // 200/202 = primit; orice altceva nu oprește publicarea
  console.log(`[indexnow] ${urls.length} adrese trimise pentru ${host}: HTTP ${response.status}`)
}

main().catch((error) => {
  console.warn('[indexnow] Nu am putut trimite adresele:', error.message)
})
