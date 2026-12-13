import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  PHONE_PRIMARY,
  PHONE_PRIMARY_DISPLAY,
  PHONE_SECONDARY,
  PHONE_SECONDARY_DISPLAY,
} from '../lib/config'
import { vehicleAnalyticsData } from '../lib/format'
import { goSection } from '../lib/router'
import { trackInteraction } from '../analytics'
import { CloseIcon, HeartIcon, MenuIcon, PhoneIcon } from './Icons'
import { Link, PhoneLink } from './Links'

const SECTIONS = [
  { id: 'stoc', label: 'Stoc' },
  { id: 'despre', label: 'Despre noi' },
  { id: 'locatie', label: 'Locație' },
  { id: 'contact', label: 'Contact' },
]

export default function Header({ favoriteCount, activeVehicle }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const analytics = vehicleAnalyticsData(activeVehicle, 'header')

  useEffect(() => {
    if (!menuOpen) return undefined

    const onKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const openSection = (id) => {
    setMenuOpen(false)
    goSection(id)
  }

  return (
    <header className={`header ${menuOpen ? 'menuOpen' : ''}`}>
      <Link to="/" className="brandButton" aria-label="CAT Courier Auto - pagina principală" onNavigate={() => setMenuOpen(false)}>
        <img
          src="/logo-header-light.webp"
          alt="CAT Courier"
          className="headerLogo"
          width="640"
          height="134"
          decoding="async"
        />
        <div className="brandDivider" />
        <div className="brandAuto">
          <strong>Auto</strong>
          <span>Autoturisme & Autoutilitare</span>
        </div>
      </Link>

      <nav className="desktopNav" aria-label="Navigare principală">
        {SECTIONS.map((section) => (
          <button key={section.id} type="button" onClick={() => openSection(section.id)}>
            {section.label}
          </button>
        ))}
      </nav>

      <div className="headerRight">
        <div className="headerPhones">
          <PhoneLink className="headerPrimaryPhone" analytics={analytics} />
          <PhoneLink
            phone={PHONE_SECONDARY}
            display={PHONE_SECONDARY_DISPLAY}
            analytics={{ ...analytics, location: 'header_secondary' }}
            showIcon={false}
          />
        </div>

        <a
          href={`tel:${PHONE_PRIMARY}`}
          className="headerIconButton headerCallButton"
          aria-label={`Sună la ${PHONE_PRIMARY_DISPLAY}`}
          onClick={() => trackInteraction('phone_click', { ...analytics, location: 'header_icon' })}
        >
          <PhoneIcon size={20} />
        </a>

        <Link
          to="/favorite"
          className="headerIconButton favoriteNav"
          aria-label={favoriteCount > 0 ? `Favorite (${favoriteCount})` : 'Favorite'}
        >
          <HeartIcon size={20} />
          {favoriteCount > 0 && <span className="favoriteCount">{favoriteCount}</span>}
        </Link>

        <button
          type="button"
          className="headerIconButton menuButton"
          aria-label={menuOpen ? 'Închide meniul' : 'Deschide meniul'}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <CloseIcon size={22} /> : <MenuIcon size={22} />}
        </button>
      </div>

      {menuOpen && (
        <>
          {createPortal(
            <div className="mobileMenuBackdrop" aria-hidden="true" onClick={() => setMenuOpen(false)} />,
            document.body,
          )}
          <nav id="mobile-menu" className="mobileMenu" aria-label="Meniu">
            {SECTIONS.map((section) => (
              <button key={section.id} type="button" onClick={() => openSection(section.id)}>
                {section.label}
              </button>
            ))}
            <Link to="/favorite" onNavigate={() => setMenuOpen(false)}>
              Favorite{favoriteCount > 0 ? ` (${favoriteCount})` : ''}
            </Link>
            <div className="mobileMenuPhones">
              <PhoneLink analytics={{ ...analytics, location: 'mobile_menu' }} />
              <PhoneLink
                phone={PHONE_SECONDARY}
                display={PHONE_SECONDARY_DISPLAY}
                analytics={{ ...analytics, location: 'mobile_menu_secondary' }}
              />
            </div>
          </nav>
        </>
      )}
    </header>
  )
}
