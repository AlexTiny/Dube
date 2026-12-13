export const COMPANY = {
  legalName: 'CAT COURIER SRL',
  brand: 'CAT Courier Auto',
  subtitle: 'Autoturisme & Autoutilitare',
  cui: 'RO16864100',
  registry: 'J2004000528511',
  email: '',
}

export const PHONE_PRIMARY = '+40799600001'
export const PHONE_PRIMARY_DISPLAY = '+40 799 600 001'
export const PHONE_SECONDARY = '+40740457856'
export const PHONE_SECONDARY_DISPLAY = '+40 740 457 856'
export const WHATSAPP = '40799600001'
export const VAT_RATE = 21

export const ADDRESS = 'Str. Varianta Nord nr. 12E, Călărași, jud. Călărași, România'
export const ADDRESS_PARTS = {
  street: 'Str. Varianta Nord nr. 12E',
  city: 'Călărași',
  region: 'Călărași',
  postalCode: '',
  country: 'RO',
}
export const MAP_URL = 'https://www.google.com/maps/search/?api=1&query=Strada+Varianta+Nord+12E+Calarasi+Romania'
export const SAL_URL = 'https://reclamatiisal.anpc.ro/'
export const ANPC_URL = 'https://anpc.ro/'

/*
 * Programul de lucru. Completează-l și apare automat pe site
 * (secțiunea „Ne găsești”, contact) și în datele pentru Google.
 * Exemplu:
 * [
 *   { days: 'Luni – Vineri', hours: '09:00 – 18:00', schema: 'Mo-Fr 09:00-18:00' },
 *   { days: 'Sâmbătă', hours: '09:00 – 13:00', schema: 'Sa 09:00-13:00' },
 * ]
 */
/* Zonele în care vindem (pentru Google și asistenții AI) */
export const SERVICE_AREAS = [
  { name: 'Călărași', type: 'AdministrativeArea', label: 'județul Călărași' },
  { name: 'București', type: 'City', label: 'București' },
  { name: 'Ilfov', type: 'AdministrativeArea', label: 'județul Ilfov' },
  { name: 'Ialomița', type: 'AdministrativeArea', label: 'județul Ialomița' },
  { name: 'Constanța', type: 'AdministrativeArea', label: 'județul Constanța' },
  { name: 'Giurgiu', type: 'AdministrativeArea', label: 'județul Giurgiu' },
]
export const SERVICE_AREAS_TEXT = 'Călărași, București, Ilfov, Ialomița, Constanța, Giurgiu și din toată România'

export const OPENING_HOURS = [
  {
    days: 'Luni – Vineri',
    hours: '09:00 – 17:00',
    schema: 'Mo-Fr 09:00-17:00',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '09:00',
    closes: '17:00',
  },
]

/*
 * Adresa publică a site-ului. Se setează cu VITE_SITE_URL în .env
 * când trecem pe domeniul propriu.
 */
const env = import.meta.env || {}

export const SITE_URL = (env.VITE_SITE_URL || 'https://dube.catcourier.ro').replace(/\/+$/, '')

export const SUPABASE_URL = env.VITE_SUPABASE_URL || ''
export const SUPABASE_KEY = env.VITE_SUPABASE_PUBLISHABLE_KEY || ''

export const FUEL_OPTIONS = ['Diesel', 'Benzină', 'Benzină + GPL', 'Hybrid', 'Plug-in Hybrid', 'Electric']
export const GEARBOX_OPTIONS = [
  'Manuală, 5 trepte',
  'Manuală, 6 trepte',
  'Automată',
  'Automată 9G-TRONIC',
  'e-CVT',
]
export const TRACTION_OPTIONS = ['Față', 'Spate', '4x4']
export const STATUS_OPTIONS = ['În stoc', 'Rezervat', 'Vândut']
