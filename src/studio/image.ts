import { coverIsImage } from '../calendar/model'

export async function loadCover(file: File) {
  if (file.size > 12_000_000) throw new Error('Use a photo up to 12 MB.')
  if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type)) {
    throw new Error('Choose a JPEG, PNG, WebP, or AVIF photo.')
  }
  const url = URL.createObjectURL(file)
  const image = new Image()
  image.src = url
  try {
    await image.decode()
    if (!image.naturalWidth || !image.naturalHeight) throw new Error('The photo is empty.')
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d', { alpha: false })
    if (!context) throw new Error('The photo could not be processed.')
    for (const limit of [1350, 1000, 760, 550]) {
      const ratio = Math.min(1, limit / Math.max(image.naturalWidth, image.naturalHeight))
      canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio))
      canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio))
      context.fillStyle = '#162725'
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      const webp = canvas.toDataURL('image/webp', 0.79)
      const data = webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.78)
      if (coverIsImage(data)) return data
    }
    throw new Error('Use a smaller photo.')
  } finally {
    URL.revokeObjectURL(url)
  }
}
