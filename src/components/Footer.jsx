import {
  ADDRESS,
  ANPC_URL,
  COMPANY,
  OPENING_HOURS,
  PHONE_SECONDARY,
  PHONE_SECONDARY_DISPLAY,
  SAL_URL,
} from '../lib/config'
import { vehicleAnalyticsData } from '../lib/format'
import { Link, PhoneLink } from './Links'

export default function Footer({ onCookieSettings, activeVehicle }) {
  const analytics = vehicleAnalyticsData(activeVehicle, 'footer')

  return (
    <footer className="footer">
      <div className="footerBrand">
        <img src="/logo-header-light.webp" alt="CAT Courier" width="640" height="134" loading="lazy" decoding="async" />
        <strong>CAT Courier Auto</strong>
        <span>Autoturisme & Autoutilitare</span>
      </div>

      <div className="footerCompany">
        <strong>{COMPANY.legalName}</strong>
        <span>CUI: {COMPANY.cui}</span>
        <span>Reg. Com.: {COMPANY.registry}</span>
        <span>{ADDRESS}</span>
        {OPENING_HOURS.map((item) => (
          <span key={item.days}>{item.days}: {item.hours}</span>
        ))}
        <PhoneLink analytics={analytics} showIcon={false} />
        <PhoneLink
          phone={PHONE_SECONDARY}
          display={PHONE_SECONDARY_DISPLAY}
          analytics={{ ...analytics, location: 'footer_secondary' }}
          showIcon={false}
        />
        {COMPANY.email && <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>}
      </div>

      <nav className="footerLinks" aria-label="Informații legale">
        <Link to="/legal/confidentialitate">Confidențialitate</Link>
        <Link to="/legal/cookies">Cookies</Link>
        <button type="button" onClick={onCookieSettings}>Setări cookies</button>
        <Link to="/legal/termeni">Termeni și condiții</Link>
        <Link to="/legal/date-companie">Date companie</Link>
        <a href={ANPC_URL} target="_blank" rel="noopener noreferrer">ANPC</a>
        <a href={SAL_URL} target="_blank" rel="noopener noreferrer">SAL</a>
      </nav>

      <div className="footerBottom">
        <p>
          © {new Date().getFullYear()} {COMPANY.legalName}. Toate drepturile rezervate. Textele și fotografiile
          nu pot fi preluate fără acordul nostru scris.
        </p>
        <Link to="/admin" className="footerAdminLink">Admin</Link>
      </div>
    </footer>
  )
}
