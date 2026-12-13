import { useEffect } from 'react'
import { PHONE_SECONDARY, PHONE_SECONDARY_DISPLAY } from '../lib/config'
import {
  formatFirstRegistration,
  formatKm,
  formatPrice,
  formatYear,
  vehicleAnalyticsData,
  vehicleTypeLabel,
} from '../lib/format'
import { trackInteraction } from '../analytics'
import Gallery from '../components/Gallery'
import { CheckIcon } from '../components/Icons'
import { Link, PhoneLink } from '../components/Links'
import StockNotice from '../components/StockNotice'
import RequestForm from '../components/RequestForm'
import { CompareButton } from '../components/Compare'
import { VerificationBox } from '../components/Verification'

const PENDING = 'În curs de actualizare'

export default function VehiclePage({ vehicle, favorites, toggleFavorite, loading, error, onRetry, compare }) {
  useEffect(() => {
    if (!vehicle) return
    trackInteraction('vehicle_view', vehicleAnalyticsData(vehicle, 'vehicle_page'))
    // trimitem o singură dată pe vehicul
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vehicle?.id])

  if (!vehicle && loading) {
    return (
      <section className="vehiclePage" aria-busy="true">
        <div className="skeleton skeletonLine short" />
        <div className="skeleton skeletonTitle" />
        <div className="skeleton skeletonGallery" />
      </section>
    )
  }

  if (!vehicle) {
    return (
      <section className="notFound">
        <span className="sectionLabel">CAT COURIER AUTO</span>
        {error ? (
          <>
            <h1>Nu am putut încărca anunțul.</h1>
            <StockNotice error={error} onRetry={onRetry} retrying={loading} />
          </>
        ) : (
          <>
            <h1>Vehiculul nu mai este disponibil.</h1>
            <p>Probabil a fost vândut sau retras. Vezi celelalte vehicule din stoc sau sună-ne.</p>
            <div className="notFoundActions">
              <Link to="/" className="btn btnPrimary">Vezi stocul</Link>
              <PhoneLink className="btn btnGhost" analytics={{ pageKey: 'vehicle', location: 'not_found' }} />
            </div>
          </>
        )}
      </section>
    )
  }

  const features = vehicle.features || []
  const analytics = vehicleAnalyticsData(vehicle, 'vehicle_page')

  return (
    <article className="vehiclePage">
      <Link to="/" className="backButton">← Înapoi la stoc</Link>

      <header className="vehicleTop">
        <div>
          <div className="vehicleTypeHeading">{vehicleTypeLabel(vehicle)}</div>
          <div className="vehicleBrand">{vehicle.brand}</div>
          <h1>{vehicle.model}</h1>
          <div className="vehicleSubtitle">
            {vehicle.year && <><span>{formatYear(vehicle)}</span><b aria-hidden="true">•</b></>}
            <span>{formatKm(vehicle)}</span>
            {vehicle.fuel && <><b aria-hidden="true">•</b><span>{vehicle.fuel}</span></>}
          </div>
        </div>

        <div className="vehicleTopSide">
          <div className="vehiclePriceBox"><small>Preț</small><strong>{formatPrice(vehicle)}</strong></div>
          {compare && <CompareButton vehicle={vehicle} selected={compare.ids.includes(vehicle.id)} onToggle={compare.toggle} className="compareToggle compareToggleLarge" />}
        </div>
      </header>

      <Gallery
        key={vehicle.id}
        vehicle={vehicle}
        favorite={favorites.includes(vehicle.id)}
        toggleFavorite={toggleFavorite}
      />

      <div className="vehicleContent">
        <aside className="contactCard" aria-label="Contact pentru acest vehicul">
          <span className="sectionLabel">CAT COURIER AUTO</span>
          <h2>Programează o vizionare</h2>
          <p>Sau cere o ofertă. Răspundem de luni până vineri, 09:00 – 17:00.</p>

          <RequestForm vehicle={vehicle} compact />

          <div className="contactDivider"><span>sau sună direct</span></div>

          <PhoneLink className="btn btnPrimary btnBlock" analytics={{ ...analytics, location: 'vehicle_contact_primary' }} />
          <PhoneLink
            className="btn btnGhost btnBlock"
            phone={PHONE_SECONDARY}
            display={PHONE_SECONDARY_DISPLAY}
            analytics={{ ...analytics, location: 'vehicle_contact_secondary' }}
          />
        </aside>

        <div className="vehicleDetails">
          <section className="infoSection">
            <span className="sectionLabel">SPECIFICAȚII</span>
            <h2>Date principale</h2>
            <dl className="specGrid">
              <Spec label="Categorie" value={vehicleTypeLabel(vehicle)} />
              <Spec label="An model" value={vehicle.year ? formatYear(vehicle) : PENDING} />
              <Spec label="Prima înmatriculare" value={formatFirstRegistration(vehicle)} />
              <Spec label="Kilometraj" value={formatKm(vehicle)} />
              <Spec label="Motor" value={vehicle.engine || PENDING} />
              <Spec label="Putere" value={vehicle.power || PENDING} />
              <Spec label="Cutie" value={vehicle.gearbox || PENDING} />
              <Spec label="Tracțiune" value={vehicle.traction || PENDING} />
              <Spec label="Combustibil" value={vehicle.fuel || PENDING} />
              <Spec label="VIN" value={vehicle.vin || PENDING} />
            </dl>
          </section>

          <section className="infoSection">
            <span className="sectionLabel">DESCRIERE</span>
            <h2>Despre vehicul</h2>
            <p className="description">{vehicle.description || 'Contactează CAT Courier Auto pentru toate detaliile acestui vehicul.'}</p>
          </section>

          {features.length > 0 && (
            <section className="infoSection">
              <span className="sectionLabel">DOTĂRI</span>
              <h2>Echipare</h2>
              <ul className="featureGrid">
                {features.map((feature) => (
                  <li className="feature" key={feature}><CheckIcon size={16} />{feature}</li>
                ))}
              </ul>
            </section>
          )}

          <VerificationBox />

          <WarrantyNotice />
        </div>
      </div>
    </article>
  )
}

function WarrantyNotice() {
  return (
    <section className="warrantyNotice">
      <div className="warrantyIcon" aria-hidden="true">i</div>
      <div>
        <strong>Garanție comercială</strong>
        <p>Nu se oferă o garanție comercială suplimentară. Pentru cumpărătorii care au calitatea de consumator rămân aplicabile drepturile legale privind conformitatea bunurilor, în condițiile legislației în vigoare.</p>
      </div>
    </section>
  )
}

function Spec({ label, value }) {
  const pending = value === PENDING || value === 'Kilometraj în curs de actualizare'
  return (
    <div className={pending ? 'specPending' : undefined}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}
