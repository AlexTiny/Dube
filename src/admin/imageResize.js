/*
 * Micșorează fotografiile înainte de încărcare: o poză de telefon
 * de 4–8 MB devine ~250–500 KB, la 1920 px pe latura lungă.
 * Dacă browserul nu poate procesa fișierul, se urcă originalul.
 */
const MAX_SIDE = 1920
const QUALITY = 0.82

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality)
  })
}

async function loadBitmap(file) {
  if ('createImageBitmap' in window) {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' })
    } catch {
      /* continuăm cu <img> */
    }
  }

  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      URL.revokeObjectURL(url)
      resolve(image)
    }
    image.onerror = (error) => {
      URL.revokeObjectURL(url)
      reject(error)
    }
    image.src = url
  })
}

/* Semnătură discretă în colțul din dreapta-jos: pozele copiate pe alte
 * site-uri rămân marcate cu numele firmei. */
function drawWatermark(context, width, height) {
  const text = 'CAT Courier Auto · Călărași'
  const fontSize = Math.max(14, Math.round(Math.min(width, height) * 0.032))
  const padding = Math.round(fontSize * 0.9)

  context.save()
  context.font = `700 ${fontSize}px system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`
  context.textAlign = 'right'
  context.textBaseline = 'bottom'
  context.shadowColor = 'rgba(0, 0, 0, 0.55)'
  context.shadowBlur = Math.round(fontSize * 0.35)
  context.fillStyle = 'rgba(255, 255, 255, 0.82)'
  context.fillText(text, width - padding, height - padding)
  context.restore()
}

export async function resizeImage(file) {
  if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml') {
    return file
  }

  try {
    const bitmap = await loadBitmap(file)
    const width = bitmap.width
    const height = bitmap.height
    const scale = Math.min(1, MAX_SIDE / Math.max(width, height))
    const targetWidth = Math.round(width * scale)
    const targetHeight = Math.round(height * scale)

    const canvas = document.createElement('canvas')
    canvas.width = targetWidth
    canvas.height = targetHeight
    const context = canvas.getContext('2d')
    context.imageSmoothingQuality = 'high'
    context.drawImage(bitmap, 0, 0, targetWidth, targetHeight)
    bitmap.close?.()
    drawWatermark(context, targetWidth, targetHeight)

    // WebP e suportat de toate browserele actuale; dacă nu, JPEG.
    let blob = await canvasToBlob(canvas, 'image/webp', QUALITY)
    let extension = 'webp'

    if (!blob || blob.type !== 'image/webp') {
      blob = await canvasToBlob(canvas, 'image/jpeg', QUALITY)
      extension = 'jpg'
    }

    if (!blob) return file

    const baseName = (file.name || 'foto').replace(/\.[^.]+$/, '')
    return new File([blob], `${baseName}.${extension}`, { type: blob.type })
  } catch (error) {
    console.warn('Nu am putut micșora imaginea, urc originalul.', error)
    return file
  }
}
