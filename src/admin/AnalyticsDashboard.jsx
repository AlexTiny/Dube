import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../supabase'
import { formatNumber } from '../lib/format'

function sumEvent(rows, eventName) {
  return rows
    .filter((row) => row.event_name === eventName)
    .reduce((sum, row) => sum + Number(row.event_count || 0), 0)
}

export default function AnalyticsDashboard({ vehicles }) {
  const [days, setDays] = useState(7)
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true

    supabase.rpc('get_site_analytics', { p_days: days }).then(({ data, error: rpcError }) => {
      if (!active) return

      if (rpcError) {
        console.error(rpcError)
        setError(rpcError.message || 'Nu am putut încărca statisticile.')
        setRows([])
      } else {
        setError('')
        setRows(data || [])
      }

      setLoading(false)
    })

    return () => {
      active = false
    }
  }, [days, reloadKey])

  const refresh = () => {
    setLoading(true)
    setReloadKey((key) => key + 1)
  }

  const changeDays = (value) => {
    setLoading(true)
    setDays(value)
  }

  const summary = useMemo(() => {
    const byVehicle = new Map()

    rows.forEach((row) => {
      if (!row.vehicle_id) return

      if (!byVehicle.has(row.vehicle_id)) {
        const vehicle = vehicles.find((item) => item.id === row.vehicle_id)
        byVehicle.set(row.vehicle_id, {
          id: row.vehicle_id,
          slug: row.vehicle_slug || vehicle?.slug || '',
          name: vehicle ? `${vehicle.brand || ''} ${vehicle.model || ''}`.trim() : row.vehicle_slug || 'Vehicul',
          vin: vehicle?.vin || '',
          views: 0,
          phone: 0,
          whatsapp: 0,
          favorites: 0,
          gallery: 0,
        })
      }

      const item = byVehicle.get(row.vehicle_id)
      const count = Number(row.event_count || 0)

      if (row.event_name === 'vehicle_view') item.views += count
      if (row.event_name === 'phone_click') item.phone += count
      if (row.event_name === 'whatsapp_click') item.whatsapp += count
      if (row.event_name === 'favorite_add') item.favorites += count
      if (row.event_name === 'gallery_next' || row.event_name === 'gallery_prev') item.gallery += count
    })

    const vehiclesRanked = [...byVehicle.values()]
      .map((item) => ({
        ...item,
        score: Math.round(item.views + item.gallery * 0.25 + item.favorites * 4 + item.whatsapp * 8 + item.phone * 10),
      }))
      .sort((a, b) => b.score - a.score)

    const sourceMap = new Map()
    const deviceMap = new Map()
    const hourMap = new Map()

    rows
      .filter((row) => row.event_name === 'site_view')
      .forEach((row) => {
        const count = Number(row.event_count || 0)
        const source = row.source || 'direct'
        const device = row.device_type || 'unknown'

        sourceMap.set(source, (sourceMap.get(source) || 0) + count)
        deviceMap.set(device, (deviceMap.get(device) || 0) + count)

        const hour = new Date(row.bucket).getHours()
        hourMap.set(hour, (hourMap.get(hour) || 0) + count)
      })

    const toList = (map) => [...map.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count)

    return {
      siteViews: sumEvent(rows, 'site_view'),
      vehicleViews: sumEvent(rows, 'vehicle_view'),
      phone: sumEvent(rows, 'phone_click'),
      whatsapp: sumEvent(rows, 'whatsapp_click'),
      favorites: sumEvent(rows, 'favorite_add'),
      gallery: sumEvent(rows, 'gallery_next') + sumEvent(rows, 'gallery_prev'),
      vehiclesRanked,
      sources: toList(sourceMap),
      devices: toList(deviceMap),
      hours: [...hourMap.entries()].map(([hour, count]) => ({ hour, count })).sort((a, b) => b.count - a.count).slice(0, 5),
    }
  }, [rows, vehicles])

  const maxSource = Math.max(1, ...summary.sources.map((item) => item.count))
  const maxDevice = Math.max(1, ...summary.devices.map((item) => item.count))

  return (
    <section className="analyticsPanel">
      <div className="analyticsTop">
        <div>
          <span className="sectionLabel">ANALYTICS INTERN</span>
          <h2>Interesul pentru stoc</h2>
          <div className="analyticsMuted">Supabase = trafic agregat. GA4 rămâne separat pentru vizitatorii care acceptă Analiză.</div>
        </div>

        <div className="analyticsRange">
          {[1, 7, 30].map((value) => (
            <button key={value} type="button" className={days === value ? 'active' : ''} onClick={() => changeDays(value)}>
              {value === 1 ? '24h' : `${value} zile`}
            </button>
          ))}
          <button type="button" className="analyticsRefresh" onClick={refresh}>↻ Actualizează</button>
        </div>
      </div>

      {error && <div className="analyticsError">{error}</div>}

      <div className="analyticsKpis">
        <AnalyticsKpi label="Pagini" value={summary.siteViews} />
        <AnalyticsKpi label="Anunțuri deschise" value={summary.vehicleViews} />
        <AnalyticsKpi label="Telefon" value={summary.phone} />
        <AnalyticsKpi label="WhatsApp" value={summary.whatsapp} />
        <AnalyticsKpi label="Favorite" value={summary.favorites} />
        <AnalyticsKpi label="Interacțiuni poze" value={summary.gallery} />
      </div>

      {loading ? (
        <div className="analyticsMuted">Se încarcă statisticile...</div>
      ) : (
        <div className="analyticsGrid">
          <div className="analyticsCard">
            <h3>Top vehicule după interes</h3>
            <div className="analyticsTableWrap">
              <table className="analyticsTable">
                <thead>
                  <tr>
                    <th>Vehicul</th>
                    <th>Vizualizări</th>
                    <th>WhatsApp</th>
                    <th>Telefon</th>
                    <th>Favorite</th>
                    <th>Poze</th>
                    <th>Scor</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.vehiclesRanked.length === 0 ? (
                    <tr><td colSpan="7">Nu există încă date pentru acest interval.</td></tr>
                  ) : (
                    summary.vehiclesRanked.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="analyticsVehicleName">
                            <strong>{item.name}</strong>
                            <small>{item.vin || item.slug}</small>
                          </div>
                        </td>
                        <td>{item.views}</td>
                        <td>{item.whatsapp}</td>
                        <td>{item.phone}</td>
                        <td>{item.favorites}</td>
                        <td>{item.gallery}</td>
                        <td><span className="interestBadge">{item.score}</span></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <p className="analyticsMuted">Scorul este un indicator intern de interes, nu o probabilitate de vânzare.</p>
          </div>

          <div className="analyticsSide">
            <div className="analyticsCard">
              <h3>Surse trafic</h3>
              <AnalyticsBars items={summary.sources} max={maxSource} empty="Nu există încă surse înregistrate." />
            </div>

            <div className="analyticsCard">
              <h3>Dispozitive</h3>
              <AnalyticsBars items={summary.devices} max={maxDevice} empty="Nu există încă date." />
            </div>

            <div className="analyticsCard">
              <h3>Ore active</h3>
              {summary.hours.length === 0 ? (
                <div className="analyticsMuted">Nu există încă date.</div>
              ) : (
                <div className="analyticsList">
                  {summary.hours.map((item) => (
                    <div className="analyticsListRow" key={item.hour}>
                      <div><strong>{String(item.hour).padStart(2, '0')}:00 - {String((item.hour + 1) % 24).padStart(2, '0')}:00</strong></div>
                      <strong>{item.count}</strong>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

function AnalyticsKpi({ label, value }) {
  return <div className="analyticsKpi"><span>{label}</span><strong>{formatNumber(value) || 0}</strong></div>
}

function AnalyticsBars({ items, max, empty }) {
  if (items.length === 0) return <div className="analyticsMuted">{empty}</div>

  return (
    <div className="analyticsList">
      {items.slice(0, 8).map((item) => (
        <div className="analyticsListRow" key={item.name}>
          <div>
            <strong>{item.name}</strong>
            <div className="analyticsBarTrack">
              <div className="analyticsBarFill" style={{ width: `${Math.max(3, (item.count / max) * 100)}%` }} />
            </div>
          </div>
          <strong>{item.count}</strong>
        </div>
      ))}
    </div>
  )
}
