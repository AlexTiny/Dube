import {
  ADDRESS,
  ANPC_URL,
  COMPANY,
  PHONE_PRIMARY,
  PHONE_PRIMARY_DISPLAY,
  PHONE_SECONDARY,
  PHONE_SECONDARY_DISPLAY,
  SAL_URL,
  VAT_RATE,
} from '../lib/config'
import { HeartIcon } from '../components/Icons'
import { Link } from '../components/Links'
import { VehicleGrid } from '../components/VehicleCard'

export function FavoritesPage({ vehicles, favorites, toggleFavorite, loading, compare }) {
  return (
    <section className="favoritesPage">
      <Link to="/" className="backButton">← Înapoi la stoc</Link>
      <span className="sectionLabel">FAVORITE</span>
      <h1>Vehicule salvate</h1>

      {vehicles.length > 0 ? (
        <VehicleGrid vehicles={vehicles} favorites={favorites} toggleFavorite={toggleFavorite} compare={compare} />
      ) : loading ? (
        <div className="loadingBox">Se încarcă...</div>
      ) : (
        <div className="emptyState">
          <strong>Nu ai vehicule salvate.</strong>
          <p>Apasă pe <HeartIcon size={16} /> la un vehicul ca să îl găsești ușor mai târziu. Favoritele rămân salvate pe acest dispozitiv.</p>
          <Link to="/" className="btn btnPrimary">Vezi stocul</Link>
        </div>
      )}
    </section>
  )
}

export function NotFoundPage() {
  return (
    <section className="notFound">
      <span className="sectionLabel">404</span>
      <h1>Pagina nu a fost găsită.</h1>
      <p>Linkul poate fi greșit sau pagina a fost mutată.</p>
      <div className="notFoundActions">
        <Link to="/" className="btn btnPrimary">Mergi la stoc</Link>
      </div>
    </section>
  )
}

function LegalLayout({ title, eyebrow, children }) {
  return (
    <section className="legalPage">
      <Link to="/" className="backButton">← Înapoi la site</Link>
      <span className="sectionLabel">{eyebrow}</span>
      <h1>{title}</h1>
      <div className="legalContent">{children}</div>
    </section>
  )
}

export function PrivacyPage() {
  return (
    <LegalLayout eyebrow="GDPR" title="Politica de confidențialitate">
      <h2>Operatorul de date</h2>
      <p>Operatorul acestui site este <strong>{COMPANY.legalName}</strong>, CUI <strong>{COMPANY.cui}</strong>, nr. Reg. Com. <strong>{COMPANY.registry}</strong>, cu sediul la {ADDRESS}.</p>

      <h2>Date prelucrate</h2>
      <p>Site-ul public nu conține în prezent un formular prin care să colecteze direct date personale. Dacă alegi să ne contactezi prin telefon sau WhatsApp, putem prelucra datele pe care ni le comunici pentru a răspunde solicitării tale.</p>

      <h2>Formularele de pe site</h2>
      <p>Formularele de programare a vizionării, cerere de ofertă și alertă de stoc nou nu salvează și nu trimit date către serverele noastre. Ele doar pregătesc un mesaj și deschid aplicația WhatsApp (operată de WhatsApp/Meta). Datele ajung la noi numai dacă alegi să trimiți mesajul, iar atunci le folosim pentru a-ți răspunde și, în cazul alertei de stoc, pentru a te contacta când intră un vehicul potrivit. Poți cere oricând ștergerea conversației.</p>

      <h2>Măsurare agregată a traficului</h2>
      <p>Pentru statistica de bază a site-ului folosim un sistem propriu care numără agregat accesările și anumite interacțiuni, precum deschiderea unui vehicul, clickurile pe telefon, WhatsApp, favorite sau navigarea prin fotografii. Acest sistem nu creează un profil individual de vizitator și nu stochează în baza noastră un identificator de utilizator, nume, email sau fingerprint.</p>

      <h2>Google Analytics</h2>
      <p>Google Analytics 4 este activat numai dacă alegi categoria „Analiză” din preferințele de cookies. Dacă nu accepți această categorie, tag-ul Google Analytics nu este încărcat de site.</p>

      <h2>Favorite și preferințe</h2>
      <p>Favoritele, preferințele privind cookie-urile, o copie a listei publice de vehicule (pentru afișare rapidă) și o valoare aleatorie folosită la ordinea „Recomandate” sunt memorate local în browserul tău. Ele nu sunt trimise către noi.</p>

      <h2>Drepturile tale</h2>
      <p>În condițiile legislației privind protecția datelor poți solicita, după caz, acces, rectificare, ștergere, restricționare, opoziție sau portabilitate.</p>

      <h2>Contact</h2>
      <p>Ne poți contacta la <a href={`tel:${PHONE_PRIMARY}`}>{PHONE_PRIMARY_DISPLAY}</a> sau prin corespondență la sediul companiei.</p>
    </LegalLayout>
  )
}

export function CookiesPage() {
  return (
    <LegalLayout eyebrow="COOKIES" title="Politica de cookies">
      <h2>Tehnologii necesare</h2>
      <p>Site-ul utilizează stocare locală pentru funcții precum favoritele, preferințele de cookies, o copie a stocului public pentru afișare rapidă și zona de administrare.</p>

      <h2>Măsurare agregată proprie</h2>
      <p>Separat de Google Analytics, site-ul poate înregistra agregat accesări și interacțiuni tehnice pentru a înțelege interesul față de vehicule. Această măsurare nu setează un identificator propriu de vizitator și nu este folosită pentru publicitate comportamentală.</p>

      <h2>Analiză statistică opțională</h2>
      <p>Dacă alegi „Analiză”, activăm Google Analytics 4 pentru statistici mai detaliate despre utilizarea site-ului. Dacă nu accepți, Google Analytics nu este încărcat.</p>

      <h2>Marketing</h2>
      <p>În acest moment nu utilizăm instrumente de publicitate sau profilare pentru vizitatorii site-ului.</p>

      <h2>Modificarea preferințelor</h2>
      <p>Poți redeschide oricând fereastra „Setări cookies” din partea de jos a site-ului.</p>
    </LegalLayout>
  )
}

export function TermsPage() {
  return (
    <LegalLayout eyebrow="INFORMAȚII LEGALE" title="Termeni și condiții">
      <h2>Despre site</h2>
      <p>Site-ul CAT Courier Auto prezintă autoturisme și autoutilitare oferite spre vânzare de {COMPANY.legalName}.</p>

      <h2>Prețuri</h2>
      <p>Prețul introdus în panoul de administrare reprezintă prețul fără TVA. Pe site acesta este afișat în forma „preț + TVA {VAT_RATE}%”.</p>

      <h2>Disponibilitatea</h2>
      <p>Statusul unui vehicul poate fi „În stoc”, „Rezervat” sau „Vândut”. Disponibilitatea se confirmă înainte de deplasarea la parc.</p>

      <h2>Caracteristicile vehiculelor</h2>
      <p>Depunem eforturi pentru ca informațiile, kilometrajul, specificațiile și fotografiile să fie corecte și actuale. Informațiile marcate ca fiind în curs de actualizare trebuie confirmate înainte de încheierea tranzacției.</p>

      <h2>Vehicule fără fotografii</h2>
      <p>Pentru vehiculele ale căror fotografii reale nu au fost încă publicate, site-ul afișează o pictogramă generică cu mențiunea „Fotografii în curând”. Aceasta nu reprezintă vehiculul oferit efectiv spre vânzare.</p>

      <h2>Garanție comercială</h2>
      <p>{COMPANY.legalName} nu oferă o garanție comercială suplimentară pentru vehiculele rulate, dacă nu este menționat expres altfel într-un anumit anunț sau document.</p>
      <p>Această mențiune nu înlătură și nu limitează drepturile legale privind conformitatea bunurilor care se aplică cumpărătorilor ce au calitatea de consumator, conform legislației în vigoare.</p>

      <h2>Drepturi de autor</h2>
      <p>Textele, fotografiile, logo-ul și structura site-ului aparțin {COMPANY.legalName}. Preluarea, copierea sau republicarea lor, integral sau parțial, inclusiv pe alte site-uri de anunțuri, este interzisă fără acordul nostru scris. Este permisă distribuirea linkurilor către anunțuri.</p>
      <p>Colectarea automată a conținutului (scraping) și folosirea lui pentru antrenarea modelelor de inteligență artificială nu sunt permise. Asistenții AI și motoarele de căutare pot afișa informații despre anunțuri cu trimitere către acest site.</p>

      <h2>Vânzări către profesioniști</h2>
      <p>În cazul tranzacțiilor încheiate cu persoane juridice sau alți cumpărători care acționează în scop profesional, condițiile sunt stabilite în documentele contractuale.</p>
    </LegalLayout>
  )
}

export function CompanyPage() {
  return (
    <LegalLayout eyebrow="CAT COURIER" title="Date companie">
      <div className="companyLegalCard">
        <img src="/logo-header-light.webp" alt="CAT Courier" width="640" height="134" loading="lazy" />
        <h2>{COMPANY.legalName}</h2>
        <p>CUI: <strong>{COMPANY.cui}</strong></p>
        <p>Nr. Registrul Comerțului: <strong>{COMPANY.registry}</strong></p>
        <p>{ADDRESS}</p>
        <p>Telefon principal: <a href={`tel:${PHONE_PRIMARY}`}>{PHONE_PRIMARY_DISPLAY}</a></p>
        <p>Telefon secundar: <a href={`tel:${PHONE_SECONDARY}`}>{PHONE_SECONDARY_DISPLAY}</a></p>
        {COMPANY.email && <p>E-mail: <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></p>}

        <div className="legalExternalLinks">
          <a href={ANPC_URL} target="_blank" rel="noopener noreferrer">ANPC</a>
          <a href={SAL_URL} target="_blank" rel="noopener noreferrer">Soluționare alternativă a litigiilor</a>
        </div>
      </div>
    </LegalLayout>
  )
}
