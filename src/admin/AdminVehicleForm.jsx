import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../supabase'
import { FUEL_OPTIONS, GEARBOX_OPTIONS, STATUS_OPTIONS, TRACTION_OPTIONS } from '../lib/config'
import { safeFilename, slugify, storagePathFromUrl } from '../lib/format'
import { resizeImage } from './imageResize'

const EMPTY_FORM = {
  vehicle_type: 'Autoutilitară',
  vin: '',
  first_registration_date: '',
  brand: '',
  model: '',
  year: '',
  month: '',
  km: '',
  price: '',
  currency: 'EUR',
  fuel: 'Diesel',
  gearbox: 'Manuală, 5 trepte',
  power: '',
  engine: '',
  traction: 'Față',
  status: 'În stoc',
  description: '',
  featuresText: '',
  is_published: false,
  sort_order: 0,
}

function formFromVehicle(vehicle) {
  if (!vehicle) return { ...EMPTY_FORM }

  return {
    vehicle_type: vehicle.vehicle_type || 'Autoutilitară',
    vin: vehicle.vin || '',
    first_registration_date: vehicle.first_registration_date || '',
    brand: vehicle.brand || '',
    model: vehicle.model || '',
    year: vehicle.year || '',
    month: vehicle.month || '',
    km: vehicle.km ?? '',
    price: vehicle.price ?? '',
    currency: vehicle.currency || 'EUR',
    fuel: vehicle.fuel || '',
    gearbox: vehicle.gearbox || '',
    power: vehicle.power || '',
    engine: vehicle.engine || '',
    // „Fata” (fără diacritice) din anunțurile vechi devine „Față”
    traction: vehicle.traction === 'Fata' ? 'Față' : vehicle.traction || '',
    status: vehicle.status || 'În stoc',
    description: vehicle.description || '',
    featuresText: (vehicle.features || []).join('\n'),
    is_published: Boolean(vehicle.is_published),
    sort_order: vehicle.sort_order ?? 0,
  }
}

export default function AdminVehicleForm({ vehicle, onCancel, onSaved }) {
  // Componenta primește key={vehicle.id}, deci starea pornește corect la fiecare vehicul.
  const [form, setForm] = useState(() => formFromVehicle(vehicle))
  const [existingImages, setExistingImages] = useState(() => vehicle?.images || [])
  const [imagesToDelete, setImagesToDelete] = useState([])
  const [files, setFiles] = useState([])
  const [saving, setSaving] = useState(false)
  const [progress, setProgress] = useState('')
  const [error, setError] = useState('')
  // Seria CIV: stocată separat, vizibilă doar adminilor (nu apare pe site)
  const [civ, setCiv] = useState('')
  const [civLoaded, setCivLoaded] = useState(!vehicle)

  useEffect(() => {
    if (!vehicle) return undefined
    let active = true

    supabase
      .from('vehicle_private')
      .select('civ')
      .eq('vehicle_id', vehicle.id)
      .maybeSingle()
      .then(({ data, error: loadError }) => {
        if (!active) return
        if (loadError) console.error(loadError)
        setCiv(data?.civ || '')
        setCivLoaded(true)
      })

    return () => {
      active = false
    }
  }, [vehicle])

  const previews = useMemo(() => files.map((file) => ({ file, url: URL.createObjectURL(file) })), [files])

  useEffect(() => () => previews.forEach((preview) => URL.revokeObjectURL(preview.url)), [previews])

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const removeImage = (index) => {
    const url = existingImages[index]
    setExistingImages((current) => current.filter((_, imageIndex) => imageIndex !== index))
    if (url) setImagesToDelete((current) => [...current, url])
  }

  const moveImage = (index, direction) => {
    const target = index + direction
    if (target < 0 || target >= existingImages.length) return

    const next = [...existingImages]
    ;[next[index], next[target]] = [next[target], next[index]]
    setExistingImages(next)
  }

  const removeNewFile = (index) => {
    setFiles((current) => current.filter((_, fileIndex) => fileIndex !== index))
  }

  const save = async (event) => {
    event.preventDefault()
    setError('')

    if (!form.brand.trim() || !form.model.trim()) {
      setError('Completează marca și modelul.')
      return
    }

    setSaving(true)

    try {
      const features = form.featuresText.split('\n').map((item) => item.trim()).filter(Boolean)
      const text = (value) => (String(value || '').trim() || null)

      const payload = {
        vehicle_type: form.vehicle_type,
        vin: form.vin.trim() ? form.vin.trim().toUpperCase() : null,
        first_registration_date: form.first_registration_date || null,
        brand: form.brand.trim(),
        model: form.model.trim(),
        year: form.year ? Number(form.year) : null,
        month: form.month ? Number(form.month) : null,
        km: form.km === '' ? null : Number(form.km),
        price: form.price === '' ? null : Number(form.price),
        currency: form.currency,
        fuel: text(form.fuel),
        gearbox: text(form.gearbox),
        power: text(form.power),
        engine: text(form.engine),
        traction: text(form.traction),
        status: form.status,
        description: text(form.description),
        features,
        is_published: form.is_published,
        sort_order: Number(form.sort_order || 0),
      }

      let savedVehicle = vehicle

      if (vehicle) {
        const { data, error: updateError } = await supabase.from('vehicles').update(payload).eq('id', vehicle.id).select().single()
        if (updateError) throw updateError
        savedVehicle = data
      } else {
        const unique = Date.now().toString(36)
        const slug = `${slugify(`${form.brand}-${form.model}-${form.year || 'auto'}`)}-${unique}`
        const { data, error: insertError } = await supabase.from('vehicles').insert({ ...payload, slug, images: [] }).select().single()
        if (insertError) throw insertError
        savedVehicle = data
      }

      if (civLoaded) {
        const { error: civError } = await supabase
          .from('vehicle_private')
          .upsert({ vehicle_id: savedVehicle.id, civ: civ.trim().toUpperCase() || null, updated_at: new Date().toISOString() })
        if (civError) throw civError
      }

      const uploadedUrls = []

      for (let index = 0; index < files.length; index += 1) {
        setProgress(`Se pregătește fotografia ${index + 1} din ${files.length}...`)
        const file = await resizeImage(files[index])
        const filename = safeFilename(file.name || `foto-${index}.jpg`)
        const path = `${savedVehicle.id}/${Date.now()}-${index}-${filename}`

        setProgress(`Se încarcă fotografia ${index + 1} din ${files.length}...`)
        const { error: uploadError } = await supabase.storage
          .from('vehicle-images')
          .upload(path, file, { upsert: false, contentType: file.type || undefined, cacheControl: '31536000' })

        if (uploadError) throw uploadError

        const { data: publicUrlData } = supabase.storage.from('vehicle-images').getPublicUrl(path)
        uploadedUrls.push(publicUrlData.publicUrl)
      }

      setProgress('')
      const finalImages = [...existingImages, ...uploadedUrls]
      const { error: imageUpdateError } = await supabase.from('vehicles').update({ images: finalImages }).eq('id', savedVehicle.id)
      if (imageUpdateError) throw imageUpdateError

      const pathsToDelete = imagesToDelete.map(storagePathFromUrl).filter(Boolean)
      if (pathsToDelete.length > 0) await supabase.storage.from('vehicle-images').remove(pathsToDelete)

      onSaved()
    } catch (saveError) {
      console.error(saveError)
      setError(saveError.message || 'Nu am putut salva vehiculul.')
      setProgress('')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="adminVehicleForm" onSubmit={save}>
      <div className="adminFormHeader">
        <div><span className="sectionLabel">{vehicle ? 'EDITARE' : 'ANUNȚ NOU'}</span><h2>{vehicle ? `${vehicle.brand} ${vehicle.model}` : 'Adaugă vehicul'}</h2></div>
        <button type="button" onClick={onCancel} className="cancelAdminButton">Închide ×</button>
      </div>

      {error && <div className="adminError" role="alert">{error}</div>}

      <div className="formSection">
        <h3>Identificare</h3>
        <div className="adminFormGrid">
          <SelectField label="Tip vehicul *" value={form.vehicle_type} onChange={(value) => updateField('vehicle_type', value)} options={['Autoutilitară', 'Autoturism']} />
          <AdminField label="VIN" value={form.vin} onChange={(value) => updateField('vin', value.toUpperCase())} placeholder="WV1..." />
          <AdminField label="Marcă *" value={form.brand} onChange={(value) => updateField('brand', value)} />
          <AdminField label="Model *" value={form.model} onChange={(value) => updateField('model', value)} />
          <label className="adminField">
            <span>Serie CIV — doar în Admin, nu apare pe site</span>
            <input
              value={civ}
              placeholder={civLoaded ? 'ex. M710372' : 'Se încarcă...'}
              disabled={!civLoaded}
              onChange={(e) => setCiv(e.target.value.toUpperCase())}
            />
          </label>
        </div>
        <p className="adminHint">Nu scrie seria CIV în descriere: descrierea este publică.</p>
      </div>

      <div className="formSection">
        <h3>Date vehicul</h3>
        <div className="adminFormGrid">
          <AdminField label="An model" type="number" value={form.year} onChange={(value) => updateField('year', value)} />

          <label className="adminField">
            <span>Lună model</span>
            <select value={form.month} onChange={(e) => updateField('month', e.target.value)}>
              <option value="">-</option>
              {Array.from({ length: 12 }, (_, index) => index + 1).map((month) => (
                <option key={month} value={month}>{String(month).padStart(2, '0')}</option>
              ))}
            </select>
          </label>

          <AdminField label="Prima înmatriculare" type="date" value={form.first_registration_date} onChange={(value) => updateField('first_registration_date', value)} />
          <AdminField label="Kilometri" type="number" value={form.km} onChange={(value) => updateField('km', value)} />
          <AdminField label="Preț fără TVA" type="number" value={form.price} onChange={(value) => updateField('price', value)} />
          <SelectField label="Monedă" value={form.currency} onChange={(value) => updateField('currency', value)} options={['EUR', 'RON']} />
          <SelectField label="Status" value={form.status} onChange={(value) => updateField('status', value)} options={STATUS_OPTIONS} />
          <AdminField label="Ordine administrare" type="number" value={form.sort_order} onChange={(value) => updateField('sort_order', value)} />
        </div>
      </div>

      <div className="formSection">
        <h3>Date tehnice</h3>
        <div className="adminFormGrid">
          <AdminField label="Motor" value={form.engine} onChange={(value) => updateField('engine', value)} placeholder="2.0 TDI" />
          <AdminField label="Putere" value={form.power} onChange={(value) => updateField('power', value)} placeholder="150 CP" />
          <ChoiceField label="Combustibil" value={form.fuel} onChange={(value) => updateField('fuel', value)} options={FUEL_OPTIONS} />
          <ChoiceField label="Cutie" value={form.gearbox} onChange={(value) => updateField('gearbox', value)} options={GEARBOX_OPTIONS} />
          <ChoiceField label="Tracțiune" value={form.traction} onChange={(value) => updateField('traction', value)} options={TRACTION_OPTIONS} />
        </div>
      </div>

      <div className="formSection">
        <h3>Descriere și dotări</h3>
        <label className="adminField full"><span>Descriere</span><textarea rows="6" value={form.description} onChange={(e) => updateField('description', e.target.value)} /></label>
        <label className="adminField full"><span>Dotări — una pe fiecare rând</span><textarea rows="7" value={form.featuresText} onChange={(e) => updateField('featuresText', e.target.value)} /></label>
      </div>

      <div className="formSection">
        <h3>Fotografii</h3>

        {existingImages.length > 0 && (
          <div className="adminImages">
            {existingImages.map((image, index) => (
              <div className="adminImage" key={`${image}-${index}`}>
                <img src={image} alt="" loading="lazy" />
                <div className="adminImageControls">
                  <button type="button" onClick={() => moveImage(index, -1)} aria-label="Mută la stânga">←</button>
                  <button type="button" onClick={() => moveImage(index, 1)} aria-label="Mută la dreapta">→</button>
                  <button type="button" className="removeImageButton" onClick={() => removeImage(index)} aria-label="Șterge fotografia">×</button>
                </div>
                {index === 0 && <span className="mainPhotoBadge">PRINCIPALĂ</span>}
              </div>
            ))}
          </div>
        )}

        <label className="uploadBox">
          <strong>+ Adaugă fotografii reale</strong>
          <span>Pozele sunt micșorate automat și primesc semnătura „CAT Courier Auto” în colț, ca să nu poată fi refolosite de alții.</span>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              const selected = Array.from(e.target.files || [])
              setFiles((current) => [...current, ...selected])
              e.target.value = ''
            }}
          />
        </label>

        {previews.length > 0 && (
          <>
            <div className="selectedFiles"><strong>{previews.length} fotografii noi — vor fi adăugate după cele existente</strong></div>
            <div className="adminImages">
              {previews.map((preview, index) => (
                <div className="adminImage" key={preview.url}>
                  <img src={preview.url} alt="" />
                  <div className="adminImageControls">
                    <button type="button" className="removeImageButton" onClick={() => removeNewFile(index)} aria-label="Elimină fotografia">×</button>
                  </div>
                  <span className="mainPhotoBadge newPhotoBadge">NOUĂ</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="formSection publishSection">
        <label className="publishSwitch">
          <input type="checkbox" checked={form.is_published} onChange={(e) => updateField('is_published', e.target.checked)} />
          <div><strong>Publică pe site</strong><span>Dacă este dezactivat, anunțul rămâne doar în Admin.</span></div>
        </label>
      </div>

      <div className="adminFormActions">
        {progress && <span className="adminProgress" role="status">{progress}</span>}
        <button type="button" onClick={onCancel} className="secondaryAdminButton">Renunță</button>
        <button type="submit" disabled={saving} className="saveAdminButton">{saving ? 'Se salvează...' : 'Salvează'}</button>
      </div>
    </form>
  )
}

function AdminField({ label, value, onChange, type = 'text', placeholder = '' }) {
  return (
    <label className="adminField">
      <span>{label}</span>
      <input type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}

function SelectField({ label, value, onChange, options }) {
  return (
    <label className="adminField">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  )
}

/* Listă cu valorile uzuale, plus „Altă valoare” pentru cazuri speciale.
 * Valorile vechi care nu sunt în listă rămân păstrate. */
function ChoiceField({ label, value, onChange, options }) {
  const isCustom = value !== '' && !options.includes(value)
  const [custom, setCustom] = useState(isCustom)

  return (
    <label className="adminField">
      <span>{label}</span>
      {custom ? (
        <div className="choiceCustom">
          <input value={value} onChange={(e) => onChange(e.target.value)} />
          <button type="button" onClick={() => { setCustom(false); onChange(options[0]) }} aria-label="Alege din listă">Listă</button>
        </div>
      ) : (
        <select
          value={value}
          onChange={(e) => {
            if (e.target.value === '__custom') {
              setCustom(true)
              onChange('')
            } else {
              onChange(e.target.value)
            }
          }}
        >
          <option value="">-</option>
          {options.map((option) => <option key={option} value={option}>{option}</option>)}
          <option value="__custom">Altă valoare...</option>
        </select>
      )}
    </label>
  )
}
