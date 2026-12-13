import { useEffect, useRef, useState } from 'react'
import { statusClass, vehicleAnalyticsData, vehicleName } from '../lib/format'
import { trackInteraction } from '../analytics'
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon, ExpandIcon } from './Icons'
import { protectedImageProps } from '../lib/imageProps'
import { FavoriteButton, VehicleImage } from './VehicleCard'

const SWIPE_THRESHOLD = 45

/* Glisare stânga/dreapta pe ecrane tactile și cu mouse-ul. */
function useSwipe(onPrevious, onNext) {
  const start = useRef(null)
  const lastSwipe = useRef(0)

  const handlers = {
    onPointerDown: (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return
      start.current = { x: event.clientX, y: event.clientY }
    },
    onPointerUp: (event) => {
      if (!start.current) return
      const dx = event.clientX - start.current.x
      const dy = event.clientY - start.current.y
      start.current = null
      if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) < Math.abs(dy)) return
      lastSwipe.current = Date.now()
      if (dx > 0) onPrevious()
      else onNext()
    },
    onPointerCancel: () => {
      start.current = null
    },
  }

  // true imediat după o glisare (ca să nu deschidem și ecranul complet)
  const justSwiped = () => Date.now() - lastSwipe.current < 400

  return { handlers, justSwiped }
}

export default function Gallery({ vehicle, favorite, toggleFavorite }) {
  const [active, setActive] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const dialogRef = useRef(null)
  const thumbsRef = useRef(null)

  const images = vehicle.images || []
  const count = images.length
  const multiple = count > 1
  const name = vehicleName(vehicle)
  const analytics = vehicleAnalyticsData(vehicle, 'gallery')

  const previous = () => {
    if (!multiple) return
    setActive((current) => (current === 0 ? count - 1 : current - 1))
    trackInteraction('gallery_prev', analytics)
  }

  const next = () => {
    if (!multiple) return
    setActive((current) => (current === count - 1 ? 0 : current + 1))
    trackInteraction('gallery_next', analytics)
  }

  const { handlers: swipe, justSwiped } = useSwipe(previous, next)

  const onKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      previous()
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      next()
    }
  }

  // Miniatura activă rămâne vizibilă în bandă.
  useEffect(() => {
    const thumb = thumbsRef.current?.children[active]
    thumb?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }, [active])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (lightboxOpen && !dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal()
      else dialog.setAttribute('open', '')
    }
    if (!lightboxOpen && dialog.open) dialog.close()
  }, [lightboxOpen])

  return (
    <div className="gallery">
      <div
        className="galleryMain"
        role="region"
        aria-roledescription="galerie foto"
        aria-label={`Fotografii ${name}`}
        tabIndex={multiple ? 0 : undefined}
        onKeyDown={onKeyDown}
        {...(multiple ? swipe : {})}
      >
        {count > 0 ? (
          <button
            type="button"
            className="galleryImageButton"
            onClick={() => {
              // o glisare nu trebuie să deschidă și ecranul complet
              if (justSwiped()) return
              setLightboxOpen(true)
            }}
            aria-label="Deschide fotografia pe tot ecranul"
          >
            <VehicleImage vehicle={vehicle} src={images[active] || images[0]} className="galleryImage" priority />
            <span className="galleryExpandHint"><ExpandIcon size={18} /></span>
          </button>
        ) : (
          <VehicleImage vehicle={vehicle} className="galleryImage" />
        )}

        <span className={`stockBadge ${statusClass(vehicle.status)}`}>{vehicle.status}</span>

        <FavoriteButton vehicle={vehicle} selected={favorite} onToggle={toggleFavorite} className="detailFavorite" />

        {multiple && (
          <div className="galleryControls">
            <button type="button" className="galleryArrow" onClick={previous} aria-label="Fotografia anterioară">
              <ChevronLeftIcon size={24} />
            </button>
            <span className="galleryCounter" aria-live="polite">{active + 1} / {count}</span>
            <button type="button" className="galleryArrow" onClick={next} aria-label="Fotografia următoare">
              <ChevronRightIcon size={24} />
            </button>
          </div>
        )}
      </div>

      {multiple && (
        <div className="galleryThumbs" ref={thumbsRef}>
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              className={`thumb ${active === index ? 'activeThumb' : ''}`}
              onClick={() => setActive(index)}
              aria-label={`Fotografia ${index + 1} din ${count}`}
              aria-current={active === index ? 'true' : undefined}
            >
              <img src={image} alt="" loading="lazy" decoding="async" {...protectedImageProps} />
            </button>
          ))}
        </div>
      )}

      {count > 0 && (
        <dialog
          ref={dialogRef}
          className="lightbox"
          aria-label={`Fotografii ${name}`}
          onClose={() => setLightboxOpen(false)}
          onKeyDown={onKeyDown}
          onClick={(event) => {
            if (event.target === event.currentTarget) setLightboxOpen(false)
          }}
        >
          {lightboxOpen && (
            <div className="lightboxInner" {...(multiple ? swipe : {})}>
              <img src={images[active] || images[0]} alt={`${name} - fotografia ${active + 1}`} decoding="async" {...protectedImageProps} />

              <button type="button" className="lightboxClose" onClick={() => setLightboxOpen(false)} aria-label="Închide">
                <CloseIcon size={24} />
              </button>

              {multiple && (
                <div className="galleryControls lightboxControls">
                  <button type="button" className="galleryArrow" onClick={previous} aria-label="Fotografia anterioară">
                    <ChevronLeftIcon size={26} />
                  </button>
                  <span className="galleryCounter" aria-live="polite">{active + 1} / {count}</span>
                  <button type="button" className="galleryArrow" onClick={next} aria-label="Fotografia următoare">
                    <ChevronRightIcon size={26} />
                  </button>
                </div>
              )}
            </div>
          )}
        </dialog>
      )}
    </div>
  )
}
