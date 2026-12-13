import { useCallback, useEffect, useMemo, useState } from 'react'
import './admin.css'
import { supabase, supabaseConfigError } from '../supabase'
import {
  formatKm,
  formatPrice,
  formatYear,
  statusClass,
  storagePathFromUrl,
  vehicleTypeLabel,
} from '../lib/format'
import { STATUS_OPTIONS } from '../lib/config'
import { navigate } from '../lib/router'
import { Link } from '../components/Links'
import AnalyticsDashboard from './AnalyticsDashboard'
import AdminVehicleForm from './AdminVehicleForm'

/* Zona de administrare: încărcată separat (doar la /admin), ca vizitatorii
 * site-ului să nu descarce supabase-js și codul de administrare. */
export default function AdminPage({ onStockChanged }) {
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(Boolean(supabase))
  const [adminState, setAdminState] = useState({ checking: false, isAdmin: false })

  useEffect(() => {
    if (!supabase) return undefined
    let mounted = true

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return
        setSession(data.session)
      })
      .catch((error) => console.error(error))
      .finally(() => {
        if (mounted) setAuthLoading(false)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setAuthLoading(false)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!supabase || !session) return undefined
    let active = true

    // pornit dintr-un callback, nu sincron în efect
    Promise.resolve()
      .then(() => {
        if (active) setAdminState({ checking: true, isAdmin: false })
        return supabase.rpc('is_admin')
      })
      .then(({ data, error }) => {
        if (!active) return
        if (error) console.error(error)
        setAdminState({ checking: false, isAdmin: !error && data === true })
      })

    return () => {
      active = false
    }
  }, [session])

  if (supabaseConfigError) return <section className="adminDenied"><h1>{supabaseConfigError}</h1></section>
  if (authLoading || adminState.checking) return <div className="adminLoading">Se verifică accesul...</div>
  if (!session) return <AdminLogin />

  if (!adminState.isAdmin) {
    return (
      <section className="adminDenied">
        <span className="sectionLabel">ADMIN</span>
        <h1>Acces neautorizat</h1>
        <button type="button" className="btn btnGhost" onClick={() => supabase.auth.signOut()}>Ieșire</button>
      </section>
    )
  }

  return <AdminDashboard session={session} onStockChanged={onStockChanged} />
}

function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const login = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (signInError) setError('Email sau parolă incorectă.')
    setLoading(false)
  }

  return (
    <section className="adminLoginPage">
      <div className="adminLoginCard">
        <img src="/logo-header.webp" alt="CAT Courier" className="adminLoginLogo" width="640" height="134" />
        <span className="sectionLabel">CAT COURIER AUTO</span>
        <h1>Administrare</h1>

        <form onSubmit={login} className="adminLoginForm">
          <label><span>Email</span><input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label><span>Parolă</span><input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
          {error && <div className="formError" role="alert">{error}</div>}
          <button type="submit" disabled={loading}>{loading ? 'Se conectează...' : 'Intră în Admin'}</button>
        </form>
      </div>
    </section>
  )
}

function AdminDashboard({ session, onStockChanged }) {
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null) // null = listă, 'new' sau vehicul
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statsOpen, setStatsOpen] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  const fetchVehicles = useCallback(async () => {
    const [{ data, error: loadError }, { data: privateRows }] = await Promise.all([
      supabase
        .from('vehicles')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false }),
      supabase.from('vehicle_private').select('vehicle_id, civ'),
    ])

    const civById = new Map((privateRows || []).map((row) => [row.vehicle_id, row.civ]))
    return { data: (data || []).map((vehicle) => ({ ...vehicle, _civ: civById.get(vehicle.id) || '' })), error: loadError }
  }, [])

  useEffect(() => {
    let active = true

    fetchVehicles().then(({ data, error: loadError }) => {
      if (!active) return
      if (loadError) setError(loadError.message)
      else setVehicles(data)
      setLoading(false)
    })

    return () => {
      active = false
    }
  }, [fetchVehicles, reloadKey])

  const refresh = () => {
    setReloadKey((key) => key + 1)
    onStockChanged?.()
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return vehicles
    return vehicles.filter((vehicle) =>
      `${vehicle.brand} ${vehicle.model} ${vehicle.vin || ''} ${vehicle.year || ''} ${vehicle.status}`.toLowerCase().includes(q),
    )
  }, [vehicles, search])

  const publishedCount = vehicles.filter((vehicle) => vehicle.is_published).length
  const stockCount = vehicles.filter((vehicle) => vehicle.status === 'În stoc').length
  const carCount = vehicles.filter((vehicle) => vehicle.vehicle_type === 'Autoturism').length
  const vanCount = vehicles.filter((vehicle) => vehicle.vehicle_type === 'Autoutilitară').length

  const updateVehicle = async (vehicle, changes, successText) => {
    setMessage('')
    setError('')

    const { error: updateError } = await supabase.from('vehicles').update(changes).eq('id', vehicle.id)

    if (updateError) {
      setError(updateError.message)
      return
    }

    // actualizare locală imediată, apoi reîncărcare
    setVehicles((current) => current.map((item) => (item.id === vehicle.id ? { ...item, ...changes } : item)))
    if (successText) setMessage(successText)
    refresh()
  }

  const deleteVehicle = async (vehicle) => {
    if (!window.confirm(`Ștergi definitiv ${vehicle.brand} ${vehicle.model}?`)) return

    const paths = (vehicle.images || []).map(storagePathFromUrl).filter(Boolean)
    if (paths.length > 0) await supabase.storage.from('vehicle-images').remove(paths)

    const { error: deleteError } = await supabase.from('vehicles').delete().eq('id', vehicle.id)

    if (deleteError) {
      setError(deleteError.message)
      return
    }

    setMessage('Vehiculul a fost șters.')
    refresh()
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    navigate('/')
  }

  if (editing) {
    return (
      <section className="adminPage">
        <AdminVehicleForm
          key={editing === 'new' ? 'new' : editing.id}
          vehicle={editing === 'new' ? null : editing}
          onCancel={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            setMessage('Vehiculul a fost salvat.')
            refresh()
          }}
        />
      </section>
    )
  }

  return (
    <section className="adminPage">
      <div className="adminTop">
        <div><span className="sectionLabel">CAT COURIER AUTO</span><h1>Administrare stoc</h1><p>{session.user.email}</p></div>
        <div className="adminTopActions">
          <Link to="/" className="adminSiteButton">Vezi site-ul</Link>
          <button type="button" onClick={signOut} className="adminLogoutButton">Ieșire</button>
        </div>
      </div>

      <div className="adminStats adminStatsWide">
        <div><span>Total</span><strong>{vehicles.length}</strong></div>
        <div><span>Publicate</span><strong>{publishedCount}</strong></div>
        <div><span>În stoc</span><strong>{stockCount}</strong></div>
        <div><span>Autoturisme</span><strong>{carCount}</strong></div>
        <div><span>Autoutilitare</span><strong>{vanCount}</strong></div>
      </div>

      {message && <div className="adminSuccess" role="status">{message}</div>}
      {error && <div className="adminError" role="alert">{error}</div>}

      <div className="adminSectionHeader">
        <div><span className="sectionLabel">STOC</span><h2>Vehicule</h2></div>
        <div className="adminListTools">
          <input
            type="search"
            className="adminSearch"
            placeholder="Caută marcă, model, VIN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Caută în vehicule"
          />
          <button type="button" onClick={() => setEditing('new')} className="addVehicleButton">+ Adaugă vehicul</button>
        </div>
      </div>

      {loading ? (
        <div className="adminLoading">Se încarcă vehiculele...</div>
      ) : (
        <div className="adminVehicleList">
          {filtered.length === 0 && <div className="adminEmpty">Niciun vehicul găsit.</div>}
          {filtered.map((vehicle) => (
            <article className="adminVehicle" key={vehicle.id}>
              <div className="adminVehicleImage">
                {vehicle.images?.length > 0 ? <img src={vehicle.images[0]} alt="" loading="lazy" /> : <span>Fără poze</span>}
              </div>

              <div className="adminVehicleInfo">
                <div className="adminVehicleBadges">
                  <span className="vehicleTypeMiniBadge">{vehicleTypeLabel(vehicle)}</span>
                  <span className={vehicle.is_published ? 'publishedBadge' : 'draftBadge'}>{vehicle.is_published ? 'PUBLICAT' : 'NEPUBLICAT'}</span>
                  <span className="photoCountBadge">{vehicle.images?.length || 0} poze</span>
                </div>

                <strong>{vehicle.brand} {vehicle.model}</strong>
                <span>{formatYear(vehicle)} · {formatKm(vehicle)} · {formatPrice(vehicle)}</span>
                {(vehicle.vin || vehicle._civ) && (
                  <span>{[vehicle.vin && `VIN: ${vehicle.vin}`, vehicle._civ && `CIV: ${vehicle._civ}`].filter(Boolean).join(' · ')}</span>
                )}
              </div>

              <div className="adminVehicleActions">
                <label className={`adminStatusSelect ${statusClass(vehicle.status)}`}>
                  <span className="visuallyHidden">Status {vehicle.brand} {vehicle.model}</span>
                  <select
                    value={vehicle.status}
                    onChange={(e) => updateVehicle(vehicle, { status: e.target.value }, `Status actualizat: ${e.target.value}.`)}
                  >
                    {STATUS_OPTIONS.map((option) => <option key={option}>{option}</option>)}
                  </select>
                </label>
                <button type="button" onClick={() => updateVehicle(vehicle, { is_published: !vehicle.is_published })}>
                  {vehicle.is_published ? 'Retrage' : 'Publică'}
                </button>
                <button type="button" onClick={() => { setEditing(vehicle); window.scrollTo(0, 0) }}>Editează</button>
                {vehicle.is_published && <Link to={`/duba/${encodeURIComponent(vehicle.slug)}`} className="adminViewLink">Vezi</Link>}
                <button type="button" className="deleteButton" onClick={() => deleteVehicle(vehicle)}>Șterge</button>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="adminStatsToggle">
        <button type="button" className="btn btnGhost" aria-expanded={statsOpen} onClick={() => setStatsOpen((open) => !open)}>
          {statsOpen ? 'Ascunde statisticile' : 'Arată statisticile de vizitare'}
        </button>
      </div>

      {statsOpen && <AnalyticsDashboard vehicles={vehicles} />}
    </section>
  )
}
