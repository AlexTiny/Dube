import { useEffect, useMemo, useState } from 'react'
import { ADDRESS, MAP_URL, OPENING_HOURS, PHONE_SECONDARY, PHONE_SECONDARY_DISPLAY, SAL_URL, SERVICE_AREAS } from '../lib/config'
import { getTwoHourBucket, getVisitorSeed, recommendedScore, statusPriority } from '../lib/format'
import { trackInteraction } from '../analytics'
import { CheckIcon, ClockIcon, MapPinIcon } from '../components/Icons'
import { PhoneLink, WhatsappLink } from '../components/Links'
import StockNotice from '../components/StockNotice'
import StockAlert from '../components/StockAlert'
import { VerificationSection } from '../components/Verification'
import { faqItems } from '../lib/seoData'
import { VehicleGrid, VehicleGridSkeleton } from '../components/VehicleCard'

const TYPE_FILTERS = [
  { value: 'Toate', label: 'Toate' },
  { value: 'Autoutilitară', label: 'Autoutilitare' },
  { value: 'Autoturism', label: 'Autoturisme' },
]

const STATUS_FILTERS = [
  { value: 'disponibile', label: 'Disponibile', match: (status) => status !== 'Vândut' },
  { value: 'stoc', label: 'În stoc', match: (status) => status === 'În stoc' },
  { value: 'rezervat', label: 'Rezervate', match: (status) => status === 'Rezervat' },
  { value: 'toate', label: 'Toate, inclusiv vândute', match: () => true },
]

function sortVehicles(list, sortBy, bucket, seed) {
  const byNullable = (getter, direction = 1) => (a, b) => {
    const va = getter(a)
    const vb = getter(b)
    if (va === null || va === undefined || va === '') return 1
    if (vb === null || vb === undefined || vb === '') return -1
    return (Number(va) - Number(vb)) * direction
  }

  const result = [...list]

  if (sortBy === 'priceAsc') return result.sort(byNullable((v) => v.price))
  if (sortBy === 'priceDesc') return result.sort(byNullable((v) => v.price, -1))
  if (sortBy === 'yearDesc') return result.sort((a, b) => Number(b.year || 0) - Number(a.year || 0))
  if (sortBy === 'kmAsc') return result.sort(byNullable((v) => v.km))

  return result.sort((a, b) => {
    const statusDiff = statusPriority(a.status) - statusPriority(b.status)
    if (statusDiff !== 0) return statusDiff
    // vehiculele cu fotografii întâi
    const photoDiff = Number((b.images?.length || 0) > 0) - Number((a.images?.length || 0) > 0)
    if (photoDiff !== 0) return photoDiff
    return recommendedScore(a, bucket, seed) - recommendedScore(b, bucket, seed)
  })
}

export default function HomePage({ vehicles, favorites, toggleFavorite, loading, error, cachedAt, onRetry, compare }) {
  const [search, setSearch] = useState('')
  const [vehicleType, setVehicleType] = useState('Toate')
  const [brand, setBrand] = useState('Toate')
  const [status, setStatus] = useState('disponibile')
  const [minYear, setMinYear] = useState('')
  const [maxKm, setMaxKm] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [sortBy, setSortBy] = useState('recommended')
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [rotationBucket, setRotationBucket] = useState(getTwoHourBucket)
  const [visitorSeed] = useState(getVisitorSeed)

  useEffect(() => {
    const interval = window.setInterval(() => {
      const current = getTwoHourBucket()
      setRotationBucket((previous) => (previous === current ? previous : current))
    }, 60000)

    return () => window.clearInterval(interval)
  }, [])

  const brands = useMemo(
    () => ['Toate', ...[...new Set(vehicles.map((vehicle) => vehicle.brand).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ro'))],
    [vehicles],
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const statusMatch = STATUS_FILTERS.find((item) => item.value === status)?.match || (() => true)

    const result = vehicles.filter((vehicle) => {
      const searchable = `${vehicle.brand || ''} ${vehicle.model || ''} ${vehicle.engine || ''} ${vehicle.vin || ''} ${vehicle.vehicle_type || ''} ${vehicle.year || ''}`.toLowerCase()

      return (
        (!q || searchable.includes(q)) &&
        (vehicleType === 'Toate' || vehicle.vehicle_type === vehicleType) &&
        (brand === 'Toate' || vehicle.brand === brand) &&
        statusMatch(vehicle.status) &&
        (!minYear || Number(vehicle.year) >= Number(minYear)) &&
        (!maxKm || vehicle.km === null || vehicle.km === undefined || Number(vehicle.km) <= Number(maxKm)) &&
        (!maxPrice || vehicle.price === null || vehicle.price === undefined || Number(vehicle.price) <= Number(maxPrice))
      )
    })

    return sortVehicles(result, sortBy, rotationBucket, visitorSeed)
  }, [vehicles, search, vehicleType, brand, status, minYear, maxKm, maxPrice, sortBy, rotationBucket, visitorSeed])

  const hasFilters =
    search || vehicleType !== 'Toate' || brand !== 'Toate' || status !== 'disponibile' || minYear || maxKm || maxPrice || sortBy !== 'recommended'

  const clearFilters = () => {
    setSearch('')
    setVehicleType('Toate')
    setBrand('Toate')
    setStatus('disponibile')
    setMinYear('')
    setMaxKm('')
    setMaxPrice('')
    setSortBy('recommended')
  }

  const availableCount = vehicles.filter((vehicle) => vehicle.status === 'În stoc').length
  const carsCount = vehicles.filter((vehicle) => vehicle.vehicle_type === 'Autoturism' && vehicle.status !== 'Vândut').length
  const vansCount = vehicles.filter((vehicle) => vehicle.vehicle_type === 'Autoutilitară' && vehicle.status !== 'Vândut').length
  const showCounts = !loading && vehicles.length > 0
  // Fotografia din hero: primul vehicul disponibil cu poze
  const featured = vehicles.find((vehicle) => vehicle.status !== 'Vândut' && vehicle.images?.length > 0)
  const showError = Boolean(error)
  const noData = !loading && vehicles.length === 0

  return (
    <>
      <section className="hero">
        {featured ? (
          <div className="heroPhoto" aria-hidden="true">
            <img src={featured.images[0]} alt="" decoding="async" fetchPriority="high" draggable={false} />
          </div>
        ) : (
          <img src="/icon-512.png" alt="" className="heroBrandMark" width="512" height="512" />
        )}
        <div className="heroOverlay" />

        <div className="heroContent">
          <span className="heroEyebrow">CAT COURIER AUTO · CĂLĂRAȘI</span>
          <h1>Autoturisme și autoutilitare <span>rulate, gata de drum.</span></h1>
          <p>Dube și autoutilitare second hand, verificate înainte de vânzare. Parc auto în Călărași, pentru clienți din București, Ilfov, Ialomița, Constanța, Giurgiu și toată țara.</p>

          <div className="heroActions">
            <a href="#stoc" className="btn btnPrimary btnLarge" onClick={(event) => {
              event.preventDefault()
              document.getElementById('stoc')?.scrollIntoView({ block: 'start' })
            }}>
              Vezi stocul
            </a>
            <PhoneLink className="btn btnLight btnLarge" analytics={{ pageKey: 'home', location: 'hero' }}>Sună acum</PhoneLink>
            <WhatsappLink className="btn btnWhatsapp btnLarge" analytics={{ pageKey: 'home', location: 'hero' }} />
          </div>
        </div>

        <ul className="heroInfoBar">
          {showCounts && vansCount > 0 && <li><strong>{vansCount} {vansCount === 1 ? 'autoutilitară' : 'autoutilitare'}</strong><span>În oferta actuală</span></li>}
          {showCounts && carsCount > 0 && <li><strong>{carsCount} {carsCount === 1 ? 'autoturism' : 'autoturisme'}</strong><span>În oferta actuală</span></li>}
          {showCounts && availableCount > 0 && <li><strong>{availableCount} în stoc</strong><span>Disponibile imediat</span></li>}
          <li><strong>Călărași</strong><span>Str. Varianta Nord 12E</span></li>
          {!showCounts && <li><strong>Contact direct</strong><span>Telefon și WhatsApp</span></li>}
        </ul>
      </section>

      <section className="inventory" id="stoc" aria-labelledby="stoc-title">
        <div className="sectionHeading">
          <div><span className="sectionLabel">STOC ACTUAL</span><h2 id="stoc-title">Vehicule disponibile</h2></div>
        </div>

        {!noData && (
          <div className="filters">
            <div className="filterRow">
              <div className="chipGroup" role="group" aria-label="Tip vehicul">
                {TYPE_FILTERS.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    className={`chip ${vehicleType === item.value ? 'active' : ''}`}
                    aria-pressed={vehicleType === item.value}
                    onClick={() => setVehicleType(item.value)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <label className="sortField">
                <span>Sortare</span>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="recommended">Recomandate</option>
                  <option value="priceAsc">Preț crescător</option>
                  <option value="priceDesc">Preț descrescător</option>
                  <option value="yearDesc">Cele mai noi</option>
                  <option value="kmAsc">Cei mai puțini km</option>
                </select>
              </label>
            </div>

            <div className="filterRow">
              <label className="searchField">
                <span className="visuallyHidden">Caută</span>
                <input
                  type="search"
                  inputMode="search"
                  enterKeyHint="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Caută marcă, model, motor sau VIN..."
                />
              </label>

              <button
                type="button"
                className={`chip filterToggle ${showAdvanced ? 'active' : ''}`}
                aria-expanded={showAdvanced}
                aria-controls="advanced-filters"
                onClick={() => setShowAdvanced((current) => !current)}
              >
                {showAdvanced ? 'Mai puține filtre' : 'Mai multe filtre'}
              </button>
            </div>

            {showAdvanced && (
              <div className="advancedFilters" id="advanced-filters">
                <div className="chipGroup" role="group" aria-label="Disponibilitate">
                  {STATUS_FILTERS.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      className={`chip ${status === item.value ? 'active' : ''}`}
                      aria-pressed={status === item.value}
                      onClick={() => setStatus(item.value)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                {brands.length > 2 && (
                  <div className="chipGroup" role="group" aria-label="Marcă">
                    {brands.map((item) => (
                      <button
                        key={item}
                        type="button"
                        className={`chip chipSmall ${brand === item ? 'active' : ''}`}
                        aria-pressed={brand === item}
                        onClick={() => setBrand(item)}
                      >
                        {item === 'Toate' ? 'Toate mărcile' : item}
                      </button>
                    ))}
                  </div>
                )}

                <div className="advancedGrid">
                  <label><span>An minim</span><input type="number" inputMode="numeric" value={minYear} onChange={(e) => setMinYear(e.target.value)} placeholder="2012" /></label>
                  <label><span>Km maxim</span><input type="number" inputMode="numeric" value={maxKm} onChange={(e) => setMaxKm(e.target.value)} placeholder="250000" /></label>
                  <label><span>Preț maxim fără TVA (€)</span><input type="number" inputMode="numeric" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="8000" /></label>
                </div>
              </div>
            )}

            <div className="resultsBar">
              <span aria-live="polite"><strong>{filtered.length}</strong> {filtered.length === 1 ? 'vehicul' : 'vehicule'}</span>
              {hasFilters && <button type="button" className="linkButton" onClick={clearFilters}>Șterge filtrele</button>}
            </div>
          </div>
        )}

        {showError && (
          <StockNotice error={error} cachedAt={vehicles.length > 0 ? cachedAt : null} onRetry={onRetry} retrying={loading} />
        )}

        {loading && vehicles.length === 0 ? (
          <VehicleGridSkeleton />
        ) : filtered.length > 0 ? (
          <VehicleGrid vehicles={filtered} favorites={favorites} toggleFavorite={toggleFavorite} compare={compare} />
        ) : !showError ? (
          <div className="emptyState">
            {noData ? (
              <>
                <strong>Stocul este în curs de actualizare.</strong>
                <p>Pentru disponibilitatea actuală ne poți contacta direct.</p>
                <PhoneLink className="btn btnPrimary" analytics={{ pageKey: 'home', location: 'empty_state' }} />
              </>
            ) : (
              <>
                <strong>Niciun vehicul nu corespunde filtrelor.</strong>
                <p>Încearcă alte filtre sau lasă-ne o cerere mai jos și te anunțăm când intră.</p>
                <div className="notFoundActions">
                  <button type="button" className="btn btnGhost" onClick={clearFilters}>Șterge filtrele</button>
                  <a href="#alerta" className="btn btnPrimary">Anunță-mă când intră</a>
                </div>
              </>
            )}
          </div>
        ) : null}
      </section>

      <VerificationSection />

      <section className="alertSection" id="alerta" aria-labelledby="alerta-title">
        <div className="alertIntro">
          <span className="sectionLabel">ALERTĂ STOC NOU</span>
          <h2 id="alerta-title">Nu găsești ce cauți?</h2>
          <p>Spune-ne ce dubă sau mașină cauți și ce buget ai. Când intră în stoc un vehicul potrivit, te contactăm noi.</p>
        </div>
        <StockAlert />
      </section>

      <section className="aboutPremium" id="despre" aria-labelledby="despre-title">
        <div className="aboutPremiumIntro">
          <span className="sectionLabel">DESPRE NOI</span>
          <h2 id="despre-title">Mașini pentru oameni.<br />Vehicule pentru afaceri.</h2>
          <p>CAT Courier Auto este divizia CAT Courier dedicată autoturismelor și autoutilitarelor rulate. Cunoaștem vehiculele de lucru din experiența noastră zilnică în curierat.</p>
        </div>

        <div className="aboutPremiumItems">
          <PremiumItem title="Informații clare">Preț, kilometraj, specificații și fotografii prezentate transparent.</PremiumItem>
          <PremiumItem title="Contact direct">Vorbești direct cu noi prin telefon sau WhatsApp, fără intermediari.</PremiumItem>
          <PremiumItem title="Vizionare în Călărași">Vezi vehiculul în parcul nostru de pe Strada Varianta Nord nr. 12E, de luni până vineri, 09:00 – 17:00.</PremiumItem>
        </div>
      </section>

      <LocationSection />
      <FaqSection />
      <LegalHomeNotice />
      <ContactSection />
    </>
  )
}

function PremiumItem({ title, children }) {
  return (
    <div className="premiumItem">
      <span className="premiumIcon"><CheckIcon size={20} /></span>
      <div><h3>{title}</h3><p>{children}</p></div>
    </div>
  )
}

function LocationSection() {
  return (
    <section className="locationSection" id="locatie" aria-labelledby="locatie-title">
      <div>
        <span className="sectionLabel">PARC AUTO</span>
        <h2 id="locatie-title">Ne găsești în Călărași</h2>
        <p className="locationLine"><MapPinIcon size={20} /> {ADDRESS}</p>
        {OPENING_HOURS.length > 0 && (
          <ul className="openingHours" aria-label="Program">
            {OPENING_HOURS.map((item) => (
              <li key={item.days}><ClockIcon size={18} /> <span>{item.days}</span> <strong>{item.hours}</strong></li>
            ))}
          </ul>
        )}
        <div className="serviceAreas">
          <span>Vindem clienților din:</span>
          <ul>
            {SERVICE_AREAS.map((area) => <li key={area.name}>{area.name}</li>)}
            <li>toată România</li>
          </ul>
        </div>
        <a
          href={MAP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btnPrimary"
          onClick={() => trackInteraction('maps_click', { pageKey: 'home', location: 'location_section' })}
        >
          <MapPinIcon size={18} /> Deschide în Google Maps
        </a>
      </div>

      <div className="locationCard">
        <img src="/icon-192.png" alt="" width="96" height="96" loading="lazy" />
        <strong>CAT Courier Auto</strong>
        <span>Autoturisme & Autoutilitare</span>
        <p>Varianta Nord nr. 12E<br />Călărași</p>
      </div>
    </section>
  )
}

function FaqSection() {
  return (
    <section className="faqSection" id="intrebari" aria-labelledby="faq-title">
      <span className="sectionLabel">ÎNTREBĂRI FRECVENTE</span>
      <h2 id="faq-title">Ce ne întreabă clienții</h2>
      <div className="faqList">
        {faqItems().map((item) => (
          <details key={item.question} className="faqItem">
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

function LegalHomeNotice() {
  return (
    <section className="legalHomeNotice">
      <div>
        <span className="sectionLabel">INFORMAȚII PENTRU CONSUMATORI</span>
        <h2>Cumpără informat.</h2>
        <p>Informațiile juridice, confidențialitatea, politica de cookies și condițiile de vânzare sunt disponibile permanent pe site.</p>
      </div>

      <a className="salFallback" href={SAL_URL} target="_blank" rel="noopener noreferrer">
        <span>ANPC</span><strong>SAL</strong><small>Soluționarea alternativă a litigiilor</small>
      </a>
    </section>
  )
}

function ContactSection() {
  return (
    <section className="contact" id="contact" aria-labelledby="contact-title">
      <span className="contactEyebrow">CONTACT DIRECT</span>
      <h2 id="contact-title">Hai să vorbim.</h2>
      <p>Pentru stoc, vizionări și informații despre vehicule.</p>

      <div className="contactActions">
        <PhoneLink className="btn btnPrimary btnLarge" analytics={{ pageKey: 'home', location: 'contact_section' }} />
        <WhatsappLink className="btn btnWhatsapp btnLarge" analytics={{ pageKey: 'home', location: 'contact_section' }} />
        <PhoneLink
          className="btn btnOutlineLight btnLarge"
          phone={PHONE_SECONDARY}
          display={PHONE_SECONDARY_DISPLAY}
          analytics={{ pageKey: 'home', location: 'contact_section_secondary' }}
        />
      </div>

      <div className="contactAddress">{ADDRESS}</div>
    </section>
  )
}
