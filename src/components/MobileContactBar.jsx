import { formatPriceShort, hasPrice, vehicleAnalyticsData, vehicleName } from '../lib/format'
import { PhoneLink, WhatsappLink } from './Links'

/* Bară fixă jos pe telefon: Sună + WhatsApp mereu la un deget distanță.
 * Pe pagina unui vehicul arată și prețul. Ascunsă pe desktop din CSS. */
export default function MobileContactBar({ vehicle }) {
  const analytics = vehicleAnalyticsData(vehicle, 'mobile_bar')
  const message = vehicle
    ? `Bună ziua! Sunt interesat de ${vehicleName(vehicle)}${vehicle.vin ? `, VIN ${vehicle.vin}` : ''}.`
    : 'Bună ziua! Aș dori informații despre vehiculele din stoc.'

  return (
    <div className="mobileContactBar" role="region" aria-label="Contact rapid">
      {vehicle && (
        <div className="mobileBarPrice">
          <small>{hasPrice(vehicle) ? 'Preț + TVA' : 'Preț'}</small>
          <strong>{formatPriceShort(vehicle)}</strong>
        </div>
      )}
      <PhoneLink className="mobileBarCall" analytics={analytics}>Sună</PhoneLink>
      <WhatsappLink className="mobileBarWhatsapp" message={message} analytics={analytics} />
    </div>
  )
}
