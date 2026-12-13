import { PHONE_PRIMARY, PHONE_PRIMARY_DISPLAY, WHATSAPP } from '../lib/config'
import { handleLinkClick } from '../lib/router'
import { trackInteraction } from '../analytics'
import { PhoneIcon, WhatsappIcon } from './Icons'

/* Link intern: un <a href> adevărat (merge cu tab nou, copiere link,
 * citit de Google), dar navighează fără reîncărcarea paginii. */
export function Link({ to, onNavigate, children, ...props }) {
  return (
    <a href={to} onClick={(event) => handleLinkClick(event, to, onNavigate)} {...props}>
      {children}
    </a>
  )
}

export function PhoneLink({
  phone = PHONE_PRIMARY,
  display = PHONE_PRIMARY_DISPLAY,
  analytics,
  className,
  children,
  showIcon = true,
}) {
  return (
    <a
      href={`tel:${phone}`}
      className={className}
      onClick={() => trackInteraction('phone_click', analytics || {})}
    >
      {showIcon && <PhoneIcon size={18} />}
      <span>{children || display}</span>
    </a>
  )
}

export function WhatsappLink({ message, analytics, className, children = 'WhatsApp' }) {
  const href = `https://wa.me/${WHATSAPP}${message ? `?text=${encodeURIComponent(message)}` : ''}`

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={() => trackInteraction('whatsapp_click', analytics || {})}
    >
      <WhatsappIcon size={18} />
      <span>{children}</span>
    </a>
  )
}
