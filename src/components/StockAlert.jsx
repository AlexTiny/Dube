import { useState } from 'react'
import { lines, openWhatsapp } from '../lib/whatsapp'
import { trackInteraction } from '../analytics'
import { WhatsappIcon } from './Icons'

/* „Anunță-mă când intră”: clientul spune ce caută, mesajul ajunge pe
 * WhatsApp-ul firmei, iar voi îl contactați când apare vehiculul. */
export default function StockAlert({ initialType = 'Autoutilitară' }) {
  const [type, setType] = useState(initialType)
  const [model, setModel] = useState('')
  const [budget, setBudget] = useState('')
  const [year, setYear] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  const submit = (event) => {
    event.preventDefault()
    setError('')

    if (!model.trim() && !budget && !year) {
      setError('Spune-ne măcar marca/modelul, bugetul sau anul dorit.')
      return
    }

    if (!name.trim()) {
      setError('Scrie-ne numele tău, ca să știm cu cine vorbim.')
      return
    }

    const text = lines(
      'Bună ziua! Aș vrea să fiu anunțat când intră în stoc un vehicul potrivit:',
      '',
      `Tip: ${type}`,
      model.trim() && `Marcă / model: ${model.trim()}`,
      budget && `Buget maxim: ${Number(budget).toLocaleString('ro-RO')} € + TVA`,
      year && `An minim: ${year}`,
      '',
      `Nume: ${name.trim()}`,
    )

    trackInteraction('whatsapp_click', { pageKey: 'home', location: 'stock_alert' })
    openWhatsapp(text)
  }

  return (
    <form className="stockAlert" onSubmit={submit} noValidate>
      <div className="formGrid">
        <label className="formField">
          <span>Tip vehicul</span>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option>Autoutilitară</option>
            <option>Autoturism</option>
            <option>Oricare</option>
          </select>
        </label>
        <label className="formField">
          <span>Marcă / model</span>
          <input value={model} onChange={(e) => setModel(e.target.value)} placeholder="ex. VW Transporter, Ford Transit" />
        </label>
        <label className="formField">
          <span>Buget maxim fără TVA (€)</span>
          <input type="number" inputMode="numeric" min="0" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="ex. 8000" />
        </label>
        <label className="formField">
          <span>An minim</span>
          <input type="number" inputMode="numeric" min="1990" max="2100" value={year} onChange={(e) => setYear(e.target.value)} placeholder="ex. 2014" />
        </label>
        <label className="formField formFieldFull">
          <span>Numele tău</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="ex. Andrei Popescu" />
        </label>
      </div>

      {error && <p className="formError" role="alert">{error}</p>}

      <button type="submit" className="btn btnWhatsapp btnLarge">
        <WhatsappIcon size={20} /> Anunțați-mă pe WhatsApp
      </button>
      <p className="formNote">Se deschide WhatsApp cu cererea completată. Te contactăm noi când intră un vehicul potrivit.</p>
    </form>
  )
}
