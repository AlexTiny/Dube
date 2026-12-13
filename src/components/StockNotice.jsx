import { PHONE_PRIMARY_DISPLAY } from '../lib/config'
import { RefreshIcon } from './Icons'
import { PhoneLink, WhatsappLink } from './Links'

function formatSavedAt(timestamp) {
  try {
    return new Intl.DateTimeFormat('ro-RO', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestamp))
  } catch {
    return ''
  }
}

/* Afișat când stocul nu poate fi încărcat. Dacă avem o copie salvată,
 * o arătăm și spunem asta; altfel oferim contact direct. */
export default function StockNotice({ error, cachedAt, onRetry, retrying }) {
  if (!error) return null

  if (cachedAt) {
    return (
      <div className="stockNotice stockNoticeSoft" role="status">
        <p>
          Afișăm stocul salvat la {formatSavedAt(cachedAt)}. Unele informații pot fi neactualizate —
          confirmă disponibilitatea telefonic.
        </p>
        <button type="button" className="btn btnGhost btnSmall" onClick={onRetry} disabled={retrying}>
          <RefreshIcon size={16} /> {retrying ? 'Se reîncearcă...' : 'Reîncearcă'}
        </button>
      </div>
    )
  }

  return (
    <div className="stockNotice" role="alert">
      <strong>Nu am putut încărca stocul în acest moment.</strong>
      <p>Avem vehicule disponibile — sună-ne sau scrie-ne și îți spunem tot ce e în parc.</p>
      <div className="stockNoticeActions">
        <PhoneLink className="btn btnPrimary" analytics={{ pageKey: 'home', location: 'stock_error' }}>
          Sună {PHONE_PRIMARY_DISPLAY}
        </PhoneLink>
        <WhatsappLink className="btn btnWhatsapp" analytics={{ pageKey: 'home', location: 'stock_error' }} />
        <button type="button" className="btn btnGhost" onClick={onRetry} disabled={retrying}>
          <RefreshIcon size={16} /> {retrying ? 'Se reîncearcă...' : 'Reîncearcă'}
        </button>
      </div>
    </div>
  )
}
