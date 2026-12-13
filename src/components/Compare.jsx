import {
  formatFirstRegistration,
  formatKm,
  formatPrice,
  formatYear,
  statusClass,
  vehicleName,
  vehicleTypeLabel,
} from '../lib/format'
import { COMPARE_MAX } from '../lib/compare'
import { vehiclePath } from '../lib/seoData'
import { CloseIcon } from './Icons'
import { Link } from './Links'
import { VehicleImage } from './VehicleCard'

function CompareGlyph({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 3v18M16 3v18M3 8h5M16 16h5" />
    </svg>
  )
}

export function CompareButton({ vehicle, selected, onToggle, className = 'compareToggle', withLabel = true }) {
  const name = vehicleName(vehicle)
  return (
    <button
      type="button"
      className={`${className} ${selected ? 'selected' : ''}`}
      onClick={() => onToggle(vehicle.id)}
      aria-pressed={selected}
      aria-label={selected ? `Scoate ${name} din comparare` : `Adaugă ${name} la comparare`}
    >
      <CompareGlyph />
      {withLabel && <span>{selected ? 'În comparare' : 'Compară'}</span>}
    </button>
  )
}

/* Bară jos cu vehiculele alese pentru comparare. */
export function CompareBar({ vehicles, onRemove, onClear, notice }) {
  if (vehicles.length === 0 && !notice) return null

  return (
    <div className="compareBar" role="region" aria-label="Comparare vehicule">
      {notice && <p className="compareNotice" role="status">{notice}</p>}
      {vehicles.length > 0 && (
        <div className="compareBarInner">
          <ul className="compareChips">
            {vehicles.map((vehicle) => (
              <li key={vehicle.id}>
                <span>{vehicle.model}{vehicle.year ? ` · ${vehicle.year}` : ''}</span>
                <button type="button" onClick={() => onRemove(vehicle.id)} aria-label={`Scoate ${vehicleName(vehicle)}`}>
                  <CloseIcon size={14} />
                </button>
              </li>
            ))}
            {Array.from({ length: COMPARE_MAX - vehicles.length }, (_, index) => (
              <li key={`empty-${index}`} className="compareEmpty">Alege încă unul</li>
            ))}
          </ul>
          <div className="compareActions">
            <button type="button" className="linkButton" onClick={onClear}>Golește</button>
            {vehicles.length >= 2 ? (
              <Link to="/comparare" className="btn btnPrimary">Compară {vehicles.length}</Link>
            ) : (
              <span className="compareHint">Alege minim 2</span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

const ROWS = [
  ['Preț', (v) => formatPrice(v)],
  ['Disponibilitate', (v) => v.status],
  ['Categorie', (v) => vehicleTypeLabel(v)],
  ['An model', (v) => (v.year ? formatYear(v) : '—')],
  ['Prima înmatriculare', (v) => (v.first_registration_date ? formatFirstRegistration(v) : '—')],
  ['Kilometraj', (v) => (v.km !== null && v.km !== undefined ? formatKm(v) : '—')],
  ['Motor', (v) => v.engine || '—'],
  ['Putere', (v) => v.power || '—'],
  ['Combustibil', (v) => v.fuel || '—'],
  ['Cutie', (v) => v.gearbox || '—'],
  ['Tracțiune', (v) => (v.traction === 'Fata' ? 'Față' : v.traction) || '—'],
  ['Dotări', (v) => (v.features?.length ? `${v.features.length} dotări` : '—')],
]

export function ComparePage({ vehicles, onRemove, onClear }) {
  return (
    <section className="comparePage">
      <Link to="/" className="backButton">← Înapoi la stoc</Link>
      <span className="sectionLabel">COMPARARE</span>
      <h1>Compară vehiculele</h1>

      {vehicles.length < 2 ? (
        <div className="emptyState">
          <strong>Alege cel puțin 2 vehicule.</strong>
          <p>Apasă „Compară” pe cardurile din stoc, apoi revino aici.</p>
          <Link to="/" className="btn btnPrimary">Vezi stocul</Link>
        </div>
      ) : (
        <>
          <div className="compareTableWrap">
            <table className="compareTable">
              <thead>
                <tr>
                  <th scope="col"><span className="visuallyHidden">Caracteristică</span></th>
                  {vehicles.map((vehicle) => (
                    <th scope="col" key={vehicle.id}>
                      <div className="compareHead">
                        <Link to={vehiclePath(vehicle)} className="compareImage">
                          <VehicleImage vehicle={vehicle} src={vehicle.images?.[0]} />
                        </Link>
                        <span className="brand">{vehicle.brand}</span>
                        <Link to={vehiclePath(vehicle)} className="compareName">{vehicle.model}</Link>
                        <button type="button" className="linkButton" onClick={() => onRemove(vehicle.id)}>Scoate</button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map(([label, get]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {vehicles.map((vehicle) => (
                      <td key={vehicle.id}>
                        {label === 'Disponibilitate' ? <span className={`statusPill ${statusClass(vehicle.status)}`}>{get(vehicle)}</span> : get(vehicle)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="compareFooter">
            <button type="button" className="btn btnGhost" onClick={onClear}>Golește compararea</button>
          </div>
        </>
      )}
    </section>
  )
}
