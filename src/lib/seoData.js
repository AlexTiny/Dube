/*
 * Titluri, descrieri și date structurate (schema.org) pentru Google.
 * Folosit atât în browser (src/lib/seo.js) cât și la build
 * (scripts/prerender.mjs), deci fără API-uri de browser aici.
 */
import {
  ADDRESS_PARTS,
  COMPANY,
  MAP_URL,
  OPENING_HOURS,
  PHONE_PRIMARY,
  PHONE_SECONDARY,
  VAT_RATE,
} from './config.js'
import { formatKm, formatPrice, formatYear, hasPrice, vehicleName } from './format.js'

export const DEFAULT_TITLE = 'CAT Courier Auto | Autoturisme & Autoutilitare Călărași'
export const DEFAULT_DESCRIPTION =
  'CAT Courier Auto - autoturisme și autoutilitare rulate în Călărași. Vezi stocul disponibil, fotografii reale, prețuri și informații despre fiecare vehicul.'
export const OG_IMAGE_PATH = '/og-image.jpg'

export function vehiclePath(vehicle) {
  return `/duba/${encodeURIComponent(vehicle.slug)}`
}

export function vehicleTitle(vehicle) {
  const year = vehicle.year ? ` ${vehicle.year}` : ''
  return `${vehicleName(vehicle)}${year} | CAT Courier Auto Călărași`
}

export function vehicleDescription(vehicle) {
  const parts = [
    vehicle.vehicle_type === 'Autoturism' ? 'Autoturism' : 'Autoutilitară',
    vehicleName(vehicle),
    vehicle.year ? formatYear(vehicle) : null,
    vehicle.km !== null && vehicle.km !== undefined ? formatKm(vehicle) : null,
    vehicle.engine,
    vehicle.power,
    vehicle.fuel,
    formatPrice(vehicle),
  ].filter(Boolean)

  return `${parts.join(', ')}. Disponibil la CAT Courier Auto, Călărași. Sună sau scrie pe WhatsApp pentru vizionare.`.slice(0, 300)
}

export function dealerJsonLd(siteUrl) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'AutoDealer',
    '@id': `${siteUrl}/#dealer`,
    name: COMPANY.brand,
    legalName: COMPANY.legalName,
    url: `${siteUrl}/`,
    logo: `${siteUrl}/icon-512.png`,
    image: `${siteUrl}${OG_IMAGE_PATH}`,
    telephone: PHONE_PRIMARY,
    taxID: COMPANY.cui,
    address: {
      '@type': 'PostalAddress',
      streetAddress: ADDRESS_PARTS.street,
      addressLocality: ADDRESS_PARTS.city,
      addressRegion: ADDRESS_PARTS.region,
      addressCountry: ADDRESS_PARTS.country,
      ...(ADDRESS_PARTS.postalCode ? { postalCode: ADDRESS_PARTS.postalCode } : {}),
    },
    contactPoint: [
      { '@type': 'ContactPoint', telephone: PHONE_PRIMARY, contactType: 'sales', availableLanguage: 'ro' },
      { '@type': 'ContactPoint', telephone: PHONE_SECONDARY, contactType: 'sales', availableLanguage: 'ro' },
    ],
  }

  if (OPENING_HOURS.length > 0) {
    data.openingHours = OPENING_HOURS.map((item) => item.schema).filter(Boolean)
    data.openingHoursSpecification = OPENING_HOURS.filter((item) => item.dayOfWeek).map((item) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: item.dayOfWeek,
      opens: item.opens,
      closes: item.closes,
    }))
  }

  data.hasMap = MAP_URL
  data.areaServed = ['Călărași', 'România']
  data.currenciesAccepted = 'EUR, RON'
  data.knowsLanguage = 'ro'
  data.description =
    'CAT Courier Auto vinde autoturisme și autoutilitare (dube) rulate în Călărași, România. Prețuri afișate fără TVA, contact direct prin telefon și WhatsApp.'

  return data
}

/* Întrebări frecvente: apar pe pagina principală și ca FAQPage pentru
 * Google și asistenții AI. Doar informații confirmate de firmă. */
export function faqItems() {
  const hours = OPENING_HOURS.map((item) => `${item.days}: ${item.hours}`).join('; ')

  return [
    {
      question: 'Unde se află parcul auto CAT Courier Auto?',
      answer: `Parcul auto se află pe ${ADDRESS_PARTS.street}, ${ADDRESS_PARTS.city}, județul Călărași, România.`,
    },
    {
      question: 'Care este programul de lucru?',
      answer: hours ? `Programul este ${hours}.` : 'Sună-ne pentru program.',
    },
    {
      question: 'Ce vehicule vindeți?',
      answer:
        'Vindem autoturisme și autoutilitare rulate, în special dube și autoutilitare de marfă (de exemplu Volkswagen Transporter, Volkswagen Crafter, Ford Transit Custom, Renault Kangoo, Opel Movano). Stocul actual, cu preț, kilometraj și fotografii, este pe site.',
    },
    {
      question: 'Prețurile afișate includ TVA?',
      answer: `Nu. Prețurile sunt afișate fără TVA, iar la acestea se adaugă TVA ${VAT_RATE}%.`,
    },
    {
      question: 'Vehiculele sunt verificate înainte de vânzare?',
      answer:
        'Da. Verificăm kilometrajul și starea tehnică înainte de a pune vehiculul în vânzare, avem istoric de service disponibil, iar la cerere verificăm seria VIN și istoricul de daune.',
    },
    {
      question: 'Pot primi o alertă când intră în stoc vehiculul pe care îl caut?',
      answer:
        'Da. Pe site, la „Alertă stoc nou”, ne spui ce cauți și bugetul, iar cererea ajunge la noi pe WhatsApp. Te contactăm când intră un vehicul potrivit.',
    },
    {
      question: 'Pot vedea vehiculul înainte de cumpărare?',
      answer:
        'Da, vehiculele pot fi văzute la parcul din Călărași, în timpul programului. Poți programa vizionarea din pagina vehiculului (mesajul ajunge la noi pe WhatsApp) sau telefonic.',
    },
    {
      question: 'Oferiți garanție?',
      answer:
        'Nu se oferă o garanție comercială suplimentară. Pentru cumpărătorii care au calitatea de consumator rămân aplicabile drepturile legale privind conformitatea bunurilor.',
    },
    {
      question: 'Cum vă pot contacta?',
      answer: `Telefon ${PHONE_PRIMARY} sau ${PHONE_SECONDARY}, ori pe WhatsApp la ${PHONE_PRIMARY}.`,
    },
  ]
}

export function faqJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems().map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  }
}

function availability(status) {
  if (status === 'Vândut') return 'https://schema.org/SoldOut'
  if (status === 'Rezervat') return 'https://schema.org/LimitedAvailability'
  return 'https://schema.org/InStock'
}

export function vehicleJsonLd(vehicle, siteUrl) {
  const url = `${siteUrl}${vehiclePath(vehicle)}`
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Car',
    name: vehicleName(vehicle),
    url,
    brand: { '@type': 'Brand', name: vehicle.brand },
    model: vehicle.model,
    bodyType: vehicle.vehicle_type === 'Autoturism' ? 'Autoturism' : 'Autoutilitară',
    itemCondition: 'https://schema.org/UsedCondition',
    description: vehicle.description || vehicleDescription(vehicle),
  }

  if (vehicle.images?.length) data.image = vehicle.images.slice(0, 6)
  if (vehicle.year) data.vehicleModelDate = String(vehicle.year)
  if (vehicle.first_registration_date) data.dateVehicleFirstRegistered = vehicle.first_registration_date
  if (vehicle.km !== null && vehicle.km !== undefined && vehicle.km !== '') {
    data.mileageFromOdometer = { '@type': 'QuantitativeValue', value: Number(vehicle.km), unitCode: 'KMT' }
  }
  if (vehicle.fuel) data.fuelType = vehicle.fuel
  if (vehicle.gearbox) data.vehicleTransmission = vehicle.gearbox
  if (vehicle.engine) data.vehicleEngine = { '@type': 'EngineSpecification', name: vehicle.engine }
  if (vehicle.traction) data.driveWheelConfiguration = vehicle.traction
  if (vehicle.vin) data.vehicleIdentificationNumber = vehicle.vin

  if (hasPrice(vehicle)) {
    const currency = vehicle.currency === 'RON' ? 'RON' : 'EUR'
    data.offers = {
      '@type': 'Offer',
      url,
      price: Number(vehicle.price),
      priceCurrency: currency,
      availability: availability(vehicle.status),
      itemCondition: 'https://schema.org/UsedCondition',
      seller: { '@id': `${siteUrl}/#dealer` },
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: Number(vehicle.price),
        priceCurrency: currency,
        valueAddedTaxIncluded: false,
      },
    }
  }

  return data
}
