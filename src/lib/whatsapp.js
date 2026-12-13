import { WHATSAPP } from './config'

export function whatsappUrl(message) {
  return `https://wa.me/${WHATSAPP}${message ? `?text=${encodeURIComponent(message)}` : ''}`
}

/* Deschide WhatsApp cu mesajul completat (aplicația pe telefon,
 * WhatsApp Web pe calculator). Vizitatorul apasă doar „Trimite”. */
export function openWhatsapp(message) {
  const url = whatsappUrl(message)
  const opened = window.open(url, '_blank', 'noopener,noreferrer')
  if (!opened) window.location.href = url
}

export function lines(...items) {
  return items.filter(Boolean).join('\n')
}
