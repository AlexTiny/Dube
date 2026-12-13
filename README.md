# CAT Courier Auto — site stoc vehicule

Site React + Vite pentru autoturismele și autoutilitarele CAT Courier Auto (Călărași).
Datele vin din Supabase (tabelul `vehicles`, fotografiile în bucket-ul `vehicle-images`).

## Configurare

Fișier `.env` (nu se urcă pe GitHub):

```
VITE_SUPABASE_URL=https://<proiect>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
# Adresa publică a site-ului (pentru Google, sitemap, linkuri de distribuire)
VITE_SITE_URL=https://dube.surge.sh
```

Când site-ul trece pe domeniul propriu, schimbă doar `VITE_SITE_URL` și refă build-ul.

## Comenzi

| Comandă | Ce face |
| --- | --- |
| `npm run dev` | rulează local |
| `npm run build` | build + pagini pentru fiecare vehicul, `sitemap.xml`, `200.html` |
| `npm run deploy` | build și publicare pe Surge (`dube.surge.sh`) |
| `npm run lint` | verificare cod |

## Publicare automată

Workflow-ul `.github/workflows/deploy-surge.yml` publică site-ul pe dube.surge.sh
la fiecare modificare pe `main` și în fiecare noapte (ca paginile pentru Google,
`sitemap.xml` și `llms.txt` să conțină stocul actual). Are nevoie de secretele
`SURGE_LOGIN` și `SURGE_TOKEN` în GitHub. Pentru o publicare imediată după
modificări în Admin: Actions → „Publicare pe Surge” → Run workflow.

## Structură

- `src/App.jsx` — rutele și starea generală
- `src/pages/` — pagina principală, pagina vehiculului, pagini legale
- `src/components/` — header, galerie, carduri, bara de contact mobilă, cookies
- `src/admin/` — administrarea (se încarcă doar la `/admin`)
- `src/lib/` — configurare (telefoane, adresă, program), formatare, SEO, rute
- `scripts/prerender.mjs` — paginile statice pentru Google și sitemap
- `.github/workflows/supabase-keepalive.yml` — ține baza Supabase pornită

Programul de lucru se completează în `src/lib/config.js` (`OPENING_HOURS`) și apare
automat pe site și în datele pentru Google.
