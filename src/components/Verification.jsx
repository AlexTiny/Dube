import { CheckIcon } from './Icons'

const VERIFICATION_ITEMS = [
  { title: 'Kilometraj verificat', text: 'Verificăm kilometrajul înainte de a pune vehiculul în vânzare.' },
  { title: 'Verificare tehnică înainte de vânzare', text: 'Fiecare vehicul este verificat tehnic înainte să ajungă în stoc.' },
  { title: 'Istoric service disponibil', text: 'Îți arătăm istoricul de service pe care îl avem pentru vehicul.' },
  { title: 'Verificare VIN și daune la cerere', text: 'La cerere, verificăm seria VIN și istoricul de daune.' },
]

export function VerificationSection() {
  return (
    <section className="verificationSection" id="verificare" aria-labelledby="verificare-title">
      <div className="verificationIntro">
        <span className="sectionLabel">VERIFICAT ÎNAINTE DE VÂNZARE</span>
        <h2 id="verificare-title">Cumperi știind exact ce primești.</h2>
        <p>Folosim zilnic autoutilitare în curierat și știm ce contează la o dubă de lucru. De aceea verificăm fiecare vehicul înainte să-l punem în vânzare.</p>
      </div>
      <ul className="verificationGrid">
        {VERIFICATION_ITEMS.map((item, index) => (
          <li key={item.title} className="verificationItem">
            <span className="verificationNumber">0{index + 1}</span>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function VerificationBox() {
  return (
    <section className="infoSection verificationBox">
      <span className="sectionLabel">VERIFICARE ȘI ISTORIC</span>
      <h2>Verificat înainte de vânzare</h2>
      <ul>
        {VERIFICATION_ITEMS.map((item) => (
          <li key={item.title}><CheckIcon size={18} /><span>{item.title}</span></li>
        ))}
      </ul>
      <p className="verificationNote">Întreabă-ne pentru detaliile verificării acestui vehicul.</p>
    </section>
  )
}
