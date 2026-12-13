import { useEffect, useRef, useState } from 'react'
import { CloseIcon } from './Icons'
import { Link } from './Links'

function CookiePreferencesDialog({ preferences, onClose, savePreferences }) {
  const dialogRef = useRef(null)
  const [analytics, setAnalytics] = useState(preferences?.analytics || false)
  const [marketing, setMarketing] = useState(preferences?.marketing || false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return undefined
    const previouslyFocused = document.activeElement

    if (typeof dialog.showModal === 'function') dialog.showModal()
    else dialog.setAttribute('open', '')

    return () => {
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus()
    }
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="cookiePreferences"
      aria-labelledby="cookie-dialog-title"
      onClose={onClose}
      onCancel={onClose}
    >
      <div className="cookieModalHeader">
        <div>
          <span className="sectionLabel">CONFIDENȚIALITATE</span>
          <h2 id="cookie-dialog-title">Preferințe cookies</h2>
        </div>
        <button type="button" className="iconButton" onClick={onClose} aria-label="Închide">
          <CloseIcon size={22} />
        </button>
      </div>

      <div className="cookieOption">
        <div><strong>Necesare</strong><span>Funcționarea site-ului, favoritele și memorarea preferințelor.</span></div>
        <span className="alwaysOn">Mereu active</span>
      </div>

      <label className="cookieOption">
        <div><strong>Analiză</strong><span>Activează Google Analytics 4 pentru statistici detaliate despre utilizarea site-ului.</span></div>
        <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} />
      </label>

      <label className="cookieOption">
        <div><strong>Marketing</strong><span>Nu folosim momentan instrumente de marketing sau publicitate comportamentală.</span></div>
        <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />
      </label>

      <div className="cookieModalActions">
        <button type="button" className="cookieSecondary" onClick={() => savePreferences({ necessary: true, analytics: false, marketing: false })}>
          Doar necesare
        </button>
        <button type="button" className="cookiePrimary" onClick={() => savePreferences({ necessary: true, analytics, marketing })}>
          Salvează preferințele
        </button>
      </div>
    </dialog>
  )
}

export default function CookieConsent({ preferences, settingsOpen, setSettingsOpen, savePreferences }) {
  if (settingsOpen) {
    return (
      <CookiePreferencesDialog
        preferences={preferences}
        onClose={() => setSettingsOpen(false)}
        savePreferences={savePreferences}
      />
    )
  }

  if (preferences) return null

  return (
    <section className="cookieBanner" aria-label="Consimțământ cookies">
      <div className="cookieBannerText">
        <img src="/icon-192.png" alt="" width="40" height="40" />
        <div>
          <strong>Respectăm confidențialitatea ta</strong>
          <p>
            Folosim tehnologii necesare pentru funcționarea site-ului. Google Analytics este activat numai dacă alegi „Analiză”.{' '}
            <Link to="/legal/cookies">Politica de cookies</Link>
          </p>
        </div>
      </div>

      <div className="cookieBannerActions">
        <button type="button" className="cookieSettingsButton" onClick={() => setSettingsOpen(true)}>Preferințe</button>
        <button type="button" className="cookieNecessaryButton" onClick={() => savePreferences({ necessary: true, analytics: false, marketing: false })}>
          Doar necesare
        </button>
        <button type="button" className="cookieAcceptButton" onClick={() => savePreferences({ necessary: true, analytics: true, marketing: true })}>
          Acceptă toate
        </button>
      </div>
    </section>
  )
}
