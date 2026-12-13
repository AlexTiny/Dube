import { Component } from 'react'
import { PHONE_PRIMARY, PHONE_PRIMARY_DISPLAY, WHATSAPP } from '../lib/config'

/* Dacă ceva se strică neașteptat, vizitatorul vede tot un mesaj
 * cu date de contact, nu o pagină albă. */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error(error, info)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="fatalError" role="alert">
        <img src="/logo-header-light.webp" alt="CAT Courier" width="320" height="67" />
        <h1>A apărut o problemă la afișarea paginii.</h1>
        <p>Ne poți contacta direct pentru stoc și informații:</p>
        <div className="fatalErrorActions">
          <a className="btn btnPrimary" href={`tel:${PHONE_PRIMARY}`}>Sună {PHONE_PRIMARY_DISPLAY}</a>
          <a className="btn btnWhatsapp" href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <button type="button" className="btn btnGhost" onClick={() => window.location.reload()}>Reîncarcă pagina</button>
        </div>
      </div>
    )
  }
}
