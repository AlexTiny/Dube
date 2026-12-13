# CAT Courier Auto — site stoc vehicule

Site React + Vite pentru autoturismele și autoutilitarele CAT Courier Auto (Călărași).
Datele vin din Supabase (tabelul `vehicles`, fotografiile în bucket-ul `vehicle-images`).

## Configurare

Fișier `.env` (nu se urcă pe GitHub):

```
VITE_SUPABASE_URL=https://<proiect>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
# Adresa publică a site-ului (pentru Google, sitemap, linkuri de distribuire)
VITE_SITE_URL=https://dube.catcourier.ro
```

Când site-ul trece pe domeniul propriu, schimbă doar `VITE_SITE_URL` și refă build-ul.

## Comenzi

| Comandă | Ce face |
| --- | --- |
| `npm run dev` | rulează local |
| `npm run build` | build + pagini pentru fiecare vehicul, `sitemap.xml`, `200.html` |
| `npm run deploy` | build și publicare pe Surge (`dube.catcourier.ro` și vechea adresă `dube.surge.sh`) |
| `npm run lint` | verificare cod |

## Publicare

Workflow-uri GitHub Actions (`.github/workflows/`):

| Workflow | Ce face |
| --- | --- |
| `deploy-surge.yml` — „Publicare pe Surge” | publică pe dube.catcourier.ro (și dube.surge.sh) la fiecare modificare pe `main` și în fiecare noapte; are nevoie de secretele `SURGE_LOGIN` și `SURGE_TOKEN` |
| `publicare-cu-aprobare.yml` — „Publicare cu aprobare din browser” | publicare manuală fără cheie: aprobi un link Surge afișat în jurnal |
| `supabase-keepalive.yml` | citește baza de date de 3 ori pe săptămână, ca Supabase să nu o pună pe pauză |

Adresa principală este `https://dube.catcourier.ro` (CNAME `dube` → `geo.surge.world`, DNS only, în Cloudflare). Vechea adresă `dube.surge.sh` rămâne activă, cu trimitere (canonical) spre domeniul nou. Pe `*.surge.sh` Surge ignoră `robots.txt`; pe domeniul propriu se aplică.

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
