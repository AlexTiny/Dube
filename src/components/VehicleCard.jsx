import {
  formatKm,
  formatPrice,
  formatYear,
  statusClass,
  vehicleName,
  vehicleTypeLabel,
} from '../lib/format'
import { protectedImageProps } from '../lib/imageProps'
import { vehiclePath } from '../lib/seoData'
import { CarIcon, HeartIcon, VanIcon } from './Icons'
import { Link } from './Links'
import { CompareButton } from './Compare'

export function VehicleImage({ vehicle, src, className = '', priority = false, sizes }) {
  if (src) {
    return (
      <img
        src={src}
        alt={vehicleName(vehicle)}
        className={className}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        sizes={sizes}
        {...protectedImageProps}
      />
    )
  }

  const Icon = vehicle?.vehicle_type === 'Autoturism' ? CarIcon : VanIcon

  return (
    <div className={`imagePlaceholder ${className}`} role="img" aria-label={`${vehicleName(vehicle)} - fotografii în curând`}>
      <Icon size={56} strokeWidth={1.4} />
      <span>Fotografii în curând</span>
    </div>
  )
}

export function FavoriteButton({ vehicle, selected, onToggle, className = 'favorite' }) {
  const name = vehicleName(vehicle)

  return (
    <button
      type="button"
      className={`${className} ${selected ? 'selected' : ''}`}
      onClick={() => onToggle(vehicle.id)}
      aria-pressed={selected}
      aria-label={selected ? `Elimină ${name} din favorite` : `Salvează ${name} la favorite`}
    >
      <HeartIcon size={20} filled={selected} />
    </button>
  )
}

export function VehicleCard({ vehicle, favorite, toggleFavorite, priority, compare }) {
  const path = vehiclePath(vehicle)
  const cover = vehicle.images?.length > 0 ? vehicle.images[0] : null

  return (
    <article className={`card ${vehicle.status === 'Vândut' ? 'cardSold' : ''}`}>
      <Link to={path} className="cardLink" aria-label={`${vehicleName(vehicle)}, ${formatYear(vehicle)}, ${formatPrice(vehicle)}`}>
        <div className="imageWrap">
          <VehicleImage
            vehicle={vehicle}
            src={cover}
            priority={priority}
            sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw"
          />
          <div className="cardBadges">
            <span className="badge badgeDark">{formatYear(vehicle)}</span>
            <span className="badge badgeLight">{vehicleTypeLabel(vehicle)}</span>
          </div>
          <span className={`cardStatus ${statusClass(vehicle.status)}`}>{vehicle.status}</span>
        </div>

        <div className="cardBody">
          <div className="brand">{vehicle.brand}</div>
          <h3>{vehicle.model}</h3>

          <ul className="specs" aria-label="Specificații">
            <li>{formatKm(vehicle)}</li>
            {vehicle.fuel && <li>{vehicle.fuel}</li>}
            {vehicle.gearbox && <li>{vehicle.gearbox}</li>}
            {vehicle.power && <li>{vehicle.power}</li>}
          </ul>

          <div className="cardFooter">
            <div><small>Preț</small><strong>{formatPrice(vehicle)}</strong></div>
            <span className="details" aria-hidden="true">Detalii →</span>
          </div>
        </div>
      </Link>

      <FavoriteButton vehicle={vehicle} selected={favorite} onToggle={toggleFavorite} />
      {compare && (
        <CompareButton vehicle={vehicle} selected={compare.ids.includes(vehicle.id)} onToggle={compare.toggle} className="compareToggle cardCompare" />
      )}
    </article>
  )
}

export function VehicleGrid({ vehicles, favorites, toggleFavorite, compare }) {
  return (
    <div className="grid">
      {vehicles.map((vehicle, index) => (
        <VehicleCard
          key={vehicle.id}
          vehicle={vehicle}
          favorite={favorites.includes(vehicle.id)}
          toggleFavorite={toggleFavorite}
          priority={index < 3}
          compare={compare}
        />
      ))}
    </div>
  )
}

export function VehicleGridSkeleton({ count = 6 }) {
  return (
    <div className="grid" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div className="card skeletonCard" key={index}>
          <div className="imageWrap skeleton" />
          <div className="cardBody">
            <div className="skeleton skeletonLine short" />
            <div className="skeleton skeletonLine" />
            <div className="skeleton skeletonLine" />
          </div>
        </div>
      ))}
    </div>
  )
}
