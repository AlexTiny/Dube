import { useId, useState } from 'react'
import { formatPrice, formatYear, vehicleAnalyticsData, vehicleName } from '../lib/format'
import { SITE_URL } from '../lib/config'
import { vehiclePath } from '../lib/seoData'
import { lines, openWhatsapp } from '../lib/whatsapp'
import { trackInteraction } from '../analytics'
import { WhatsappIcon } from './Icons'

const REQUEST_TYPES = ['Programare vizionare', 'Ofertă de preț', 'Întrebare despre vehicul']
const TIME_SLOTS = ['Dimineața (09:00 – 12:00)', 'După-amiaza (12:00 – 17:00)', 'Oricând în program']

function todayIso() {
  const now = new Date()
  const offset = now.getTimezoneOffset() * 60000
  return new Date(now.getTime() - offset).toISOString().slice(0, 10)
}

function isWeekend(isoDate) {
  if (!isoDate) return false
  const day = new Date(`${isoDate}T12:00:00`).getDay()
  return day === 0 || day === 6
}

function formatDate(isoDate) {
  try {
    return new Intl.DateTimeFormat('ro-RO', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(`${isoDate}T12:00:00`))
  } catch {
    return isoDate
  }
}

/* Formular de vizionare / ofertă: nu salvează nimic pe site, doar
 * pregătește mesajul și deschide WhatsApp-ul firmei. */
export default function RequestForm({ vehicle, compact = false }) {
  const id = useId()
  const [type, setType] = useState(vehicle ? REQUEST_TYPES[0] : REQUEST_TYPES[2])
  const [name, setName] = useState('')
  const [date, setDate] = useState('')
  const [slot, setSlot] = useState(TIME_SLOTS[2])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const isVisit = type === REQUEST_TYPES[0]
  const weekend = isVisit && isWeekend(date)

  const submit = (event) => {
    event.preventDefault()
    setError('')

    if (!name.trim()) {
      setError('Scrie-ne numele tău, ca să știm cu cine vorbim.')
      return
    }

    if (weekend) {
      setError('Sâmbăta și duminica parcul este închis. Alege o zi de luni până vineri.')
      return
    }

    const text = lines(
      `Bună ziua! ${type} — CAT Courier Auto`,
      '',
      vehicle && `Vehicul: ${vehicleName(vehicle)}${vehicle.year ? `, ${formatYear(vehicle)}` : ''}`,
      vehicle && `Preț afișat: ${formatPrice(vehicle)}`,
      vehicle?.vin && `VIN: ${vehicle.vin}`,
      vehicle && `Link: ${SITE_URL}${vehiclePath(vehicle)}`,
      isVisit && date && `Data dorită: ${formatDate(date)}`,
      isVisit && `Interval: ${slot}`,
      message.trim() && `Mesaj: ${message.trim()}`,
      '',
      `Nume: ${name.trim()}`,
    )

    trackInteraction('whatsapp_click', { ...vehicleAnalyticsData(vehicle, 'request_form'), pageKey: vehicle ? 'vehicle' : 'home' })
    openWhatsapp(text)
  }

  return (
    <form className={`requestForm ${compact ? 'requestFormCompact' : ''}`} onSubmit={submit} noValidate>
      <fieldset className="requestTypes">
        <legend className="visuallyHidden">Tip cerere</legend>
        {REQUEST_TYPES.map((item) => (
          <label key={item} className={`chip ${type === item ? 'active' : ''}`}>
            <input type="radio" name={`${id}-type`} value={item} checked={type === item} onChange={() => setType(item)} />
            {item === 'Întrebare despre vehicul' && !vehicle ? 'Întrebare' : item}
          </label>
        ))}
      </fieldset>

      <div className="formGrid">
        <label className="formField">
          <span>Numele tău</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="ex. Andrei Popescu" />
        </label>

        {isVisit && (
          <>
            <label className="formField">
              <span>Data dorită</span>
              <input type="date" value={date} min={todayIso()} onChange={(e) => setDate(e.target.value)} />
            </label>
            <label className="formField">
              <span>Interval</span>
              <select value={slot} onChange={(e) => setSlot(e.target.value)}>
                {TIME_SLOTS.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
          </>
        )}

        <label className="formField formFieldFull">
          <span>Mesaj (opțional)</span>
          <textarea
            rows={compact ? 2 : 3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={type === REQUEST_TYPES[1] ? 'ex. plată integral, schimb, termen…' : 'Ce ai vrea să afli?'}
          />
        </label>
      </div>

      {weekend && !error && <p className="formHint">Sâmbăta și duminica parcul este închis. Programul este luni – vineri, 09:00 – 17:00.</p>}
      {error && <p className="formError" role="alert">{error}</p>}

      <button type="submit" className="btn btnWhatsapp btnBlock btnLarge">
        <WhatsappIcon size={20} /> Trimite pe WhatsApp
      </button>
      <p className="formNote">Se deschide WhatsApp cu mesajul completat; îl trimiți tu. Nu salvăm datele pe site.</p>
    </form>
  )
}
