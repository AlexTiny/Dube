import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useState } from 'react'

import './App.css'
import { setGoogleAnalyticsEnabled, trackGooglePageView, trackInteraction, trackSiteEvent } from './analytics'
import { vehicleName } from './lib/format'
import { migrateLegacyHash, useRoute } from './lib/router'
import { useCompare } from './lib/compare'
import { CompareBar, ComparePage } from './components/Compare'
import { updateSeo } from './lib/seo'
import { fetchPublicVehicles, readCache } from './lib/vehicles'
import CookieConsent from './components/CookieConsent'
import ErrorBoundary from './components/ErrorBoundary'
import Footer from './components/Footer'
import Header from './components/Header'
import MobileContactBar from './components/MobileContactBar'
import HomePage from './pages/HomePage'
import {
  CompanyPage,
  CookiesPage,
  FavoritesPage,
  NotFoundPage,
  PrivacyPage,
  TermsPage,
} from './pages/OtherPages'
import VehiclePage from './pages/VehiclePage'

// Administrarea (și supabase-js) se descarcă doar la /admin.
const AdminPage = lazy(() => import('./admin/AdminPage'))

// Linkurile vechi (#/duba/...) sunt mutate pe adresele noi înainte de prima afișare.
migrateLegacyHash()

function readCookiePreferences() {
  try {
    const stored = localStorage.getItem('cat-auto-cookie-consent')
    return stored ? JSON.parse(stored) : null
  } catch {
    return null
  }
}

function readFavorites() {
  try {
    const parsed = JSON.parse(localStorage.getItem('cat-auto-favorites') || '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function useStock() {
  const [state, setState] = useState(() => {
    const cache = readCache()
    return {
      vehicles: cache?.vehicles || [],
      cachedAt: cache?.savedAt || null,
      loading: true,
      error: '',
    }
  })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true

    fetchPublicVehicles()
      .then((vehicles) => {
        if (!active) return
        setState({ vehicles, cachedAt: Date.now(), loading: false, error: '' })
      })
      .catch((error) => {
        if (!active) return
        console.error(error)
        setState((current) => ({ ...current, loading: false, error: 'Nu am putut încărca stocul.' }))
      })

    return () => {
      active = false
    }
  }, [attempt])

  const retry = useCallback(() => {
    setState((current) => ({ ...current, loading: true }))
    setAttempt((value) => value + 1)
  }, [])

  return { ...state, retry }
}

function App() {
  const route = useRoute()
  const stock = useStock()
  const [favorites, setFavorites] = useState(readFavorites)
  const compare = useCompare()
  const [cookiePreferences, setCookiePreferences] = useState(readCookiePreferences)
  const [cookieSettingsOpen, setCookieSettingsOpen] = useState(false)

  const vehicles = stock.vehicles
  const favoriteVehicles = vehicles.filter((vehicle) => favorites.includes(vehicle.id))
  const compareVehicles = compare.ids.map((id) => vehicles.find((vehicle) => vehicle.id === id)).filter(Boolean)
  const selectedVehicle = route.page === 'vehicle' ? vehicles.find((vehicle) => vehicle.slug === route.slug) : null
  const analyticsAllowed = cookiePreferences?.analytics === true

  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
  }, [])

  // La schimbarea paginii pornim de sus.
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [route.page, route.slug])

  useEffect(() => {
    try {
      localStorage.setItem('cat-auto-favorites', JSON.stringify(favorites))
    } catch {
      /* mod privat */
    }
  }, [favorites])

  useEffect(() => {
    setGoogleAnalyticsEnabled(analyticsAllowed)
  }, [analyticsAllowed])

  useEffect(() => {
    updateSeo(route, selectedVehicle)
  }, [route, selectedVehicle])

  // Statistica proprie: o dată pe pagină (nu se repetă la schimbarea consimțământului).
  useEffect(() => {
    if (route.page === 'admin') return
    if (route.page === 'vehicle' && !selectedVehicle) return

    trackSiteEvent('site_view', {
      pageKey: route.page,
      vehicleId: selectedVehicle?.id,
      vehicleSlug: selectedVehicle?.slug,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.page, route.slug, selectedVehicle?.id])

  // Google Analytics: la fiecare pagină, și imediat după ce vizitatorul acceptă.
  useEffect(() => {
    if (!analyticsAllowed || route.page === 'admin') return
    if (route.page === 'vehicle' && !selectedVehicle) return

    trackGooglePageView({
      pageTitle: selectedVehicle ? `${vehicleName(selectedVehicle)} | CAT Courier Auto` : `CAT Courier Auto | ${route.page}`,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.page, route.slug, selectedVehicle?.id, analyticsAllowed])

  const toggleFavorite = (id) => {
    const adding = !favorites.includes(id)
    const vehicle = vehicles.find((item) => item.id === id)

    if (adding) {
      trackInteraction('favorite_add', {
        pageKey: route.page,
        vehicleId: vehicle?.id,
        vehicleSlug: vehicle?.slug,
        vehicleName: vehicle ? vehicleName(vehicle) : undefined,
        location: route.page,
      })
    }

    setFavorites((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
  }

  const saveCookiePreferences = (preferences) => {
    try {
      localStorage.setItem('cat-auto-cookie-consent', JSON.stringify(preferences))
    } catch {
      /* mod privat */
    }
    setCookiePreferences(preferences)
    setCookieSettingsOpen(false)
  }

  const isAdmin = route.page === 'admin'

  return (
    <ErrorBoundary>
      <div className={`app ${isAdmin ? 'appAdmin' : 'appPublic'}`}>
        <a className="skipLink" href="#continut">Sari la conținut</a>

        {!isAdmin && <Header favoriteCount={favorites.length} activeVehicle={selectedVehicle} />}

        <main id="continut" tabIndex={-1}>
          {route.page === 'home' && (
            <HomePage
              vehicles={vehicles}
              favorites={favorites}
              toggleFavorite={toggleFavorite}
              loading={stock.loading}
              error={stock.error}
              cachedAt={stock.cachedAt}
              onRetry={stock.retry}
              compare={compare}
            />
          )}

          {route.page === 'compare' && (
            <ComparePage vehicles={compareVehicles} onRemove={compare.toggle} onClear={compare.clear} />
          )}

          {route.page === 'favorites' && (
            <FavoritesPage
              vehicles={favoriteVehicles}
              favorites={favorites}
              toggleFavorite={toggleFavorite}
              loading={stock.loading}
              compare={compare}
            />
          )}

          {route.page === 'vehicle' && (
            <VehiclePage
              vehicle={selectedVehicle}
              favorites={favorites}
              toggleFavorite={toggleFavorite}
              loading={stock.loading}
              error={stock.error}
              onRetry={stock.retry}
              compare={compare}
            />
          )}

          {route.page === 'privacy' && <PrivacyPage />}
          {route.page === 'cookies' && <CookiesPage />}
          {route.page === 'terms' && <TermsPage />}
          {route.page === 'company' && <CompanyPage />}
          {route.page === 'notFound' && <NotFoundPage />}

          {isAdmin && (
            <Suspense fallback={<div className="adminLoading">Se încarcă administrarea...</div>}>
              <AdminPage onStockChanged={stock.retry} />
            </Suspense>
          )}
        </main>

        {!isAdmin && (
          <>
            <Footer activeVehicle={selectedVehicle} onCookieSettings={() => setCookieSettingsOpen(true)} />
            {route.page !== 'compare' && (
              <CompareBar vehicles={compareVehicles} onRemove={compare.toggle} onClear={compare.clear} notice={compare.notice} />
            )}
            <MobileContactBar vehicle={selectedVehicle} />
            <CookieConsent
              preferences={cookiePreferences}
              settingsOpen={cookieSettingsOpen}
              setSettingsOpen={setCookieSettingsOpen}
              savePreferences={saveCookiePreferences}
            />
          </>
        )}
      </div>
    </ErrorBoundary>
  )
}

export default App
